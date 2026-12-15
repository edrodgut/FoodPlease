import io
import tempfile
from PIL import Image
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, TestCase, override_settings
from apps.menu.models import Categoria, Local, Producto


class ApiIntegrationTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        User = get_user_model()
        cls.a = User.objects.create_user('a@foodplease.demo', password='TestOnly2026!')
        cls.b = User.objects.create_user('b@foodplease.demo', password='TestOnly2026!')
        cls.customer = User.objects.create_user('cliente@foodplease.demo', password='TestOnly2026!')
        cls.local_a = Local.objects.create(name='Local A', encargado=cls.a)
        cls.local_b = Local.objects.create(name='Local B', encargado=cls.b)
        cls.category = Categoria.objects.create(name='Hamburguesas')
        cls.product = Producto.objects.create(name='Producto de A', local=cls.local_a, precio=8990,
            categoria=cls.category, descripcion='Descripción del producto A', disponible=True)

    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)

    def login(self, email='a@foodplease.demo'):
        token = self.client.get('/api/csrf/').json()['csrfToken']
        response = self.client.post('/api/local/session/', {'email': email, 'password': 'TestOnly2026!'},
            content_type='application/json', HTTP_X_CSRFTOKEN=token)
        self.token = self.client.get('/api/csrf/').json()['csrfToken']
        return response

    def post(self, values):
        return self.client.post('/api/local/products/', values, content_type='application/json', HTTP_X_CSRFTOKEN=self.token)

    def patch(self, values, pk=None):
        return self.client.patch(f'/api/local/products/{pk or self.product.pk}/', values,
            content_type='application/json', HTTP_X_CSRFTOKEN=self.token)

    def values(self):
        return {'name': 'Nuevo producto', 'price': 6500, 'category': 'Hamburguesas',
                'description': 'Descripción válida para el producto', 'available': True}

    def test_anonymous_cannot_read_private_products(self):
        self.assertEqual(self.client.get('/api/local/products/').status_code, 403)

    def test_login_requires_csrf(self):
        self.assertEqual(self.client.post('/api/local/session/', {'email': self.a.username,
            'password': 'TestOnly2026!'}, content_type='application/json').status_code, 403)

    def test_invalid_password_rejected(self):
        token = self.client.get('/api/csrf/').json()['csrfToken']
        response = self.client.post('/api/local/session/', {'email': self.a.username, 'password': 'WrongPassword!'},
            content_type='application/json', HTTP_X_CSRFTOKEN=token)
        self.assertEqual(response.status_code, 401)

    def test_customer_cannot_enter_local_panel(self):
        self.assertEqual(self.login(self.customer.username).status_code, 403)

    def test_owner_can_list(self):
        self.assertEqual(self.login().status_code, 200)
        self.assertEqual([x['id'] for x in self.client.get('/api/local/products/').json()], [str(self.product.pk)])

    def test_other_local_does_not_list_product(self):
        self.login(self.b.username)
        self.assertEqual(self.client.get('/api/local/products/').json(), [])

    def test_other_local_cannot_retrieve(self):
        self.login(self.b.username)
        self.assertEqual(self.client.get(f'/api/local/products/{self.product.pk}/').status_code, 404)

    def test_other_local_cannot_edit(self):
        self.login(self.b.username)
        self.assertEqual(self.patch({'price': 100}).status_code, 404)
        self.product.refresh_from_db()
        self.assertEqual(self.product.precio, 8990)

    def test_other_local_cannot_delete(self):
        self.login(self.b.username)
        response = self.client.delete(f'/api/local/products/{self.product.pk}/', HTTP_X_CSRFTOKEN=self.token)
        self.assertEqual(response.status_code, 404)
        self.assertTrue(Producto.objects.filter(pk=self.product.pk).exists())

    def test_create_assigns_authenticated_local(self):
        self.login()
        response = self.post(self.values())
        self.assertEqual(response.status_code, 201, response.content)
        self.assertEqual(Producto.objects.get(pk=response.json()['id']).local_id, self.local_a.pk)

    def test_forged_local_rejected(self):
        self.login()
        response = self.post({**self.values(), 'local': self.local_b.pk})
        self.assertEqual(response.status_code, 400)

    def test_invalid_price_rejected(self):
        self.login()
        for price in [-1, 0, 99, 1000001, 500.5]:
            with self.subTest(price=price):
                self.assertEqual(self.post({**self.values(), 'price': price}).status_code, 400)

    def test_edit_persists_in_database(self):
        self.login()
        response = self.patch({'price': 11990, 'name': 'Producto editado'})
        self.assertEqual(response.status_code, 200, response.content)
        self.product.refresh_from_db()
        self.assertEqual((self.product.precio, self.product.name), (11990, 'Producto editado'))

    def test_mutation_requires_csrf(self):
        self.login()
        response = self.client.patch(f'/api/local/products/{self.product.pk}/', {'price': 100}, content_type='application/json')
        self.assertEqual(response.status_code, 403)

    def test_catalog_excludes_paused_products(self):
        self.login()
        self.assertEqual(self.patch({'available': False}).status_code, 200)
        public = Client().get('/api/catalog/').json()
        self.assertNotIn(str(self.product.pk), [p['id'] for p in public])

    def test_invalid_image_rejected(self):
        self.login()
        file = SimpleUploadedFile('fake.png', b'not an image', content_type='image/png')
        response = self.client.post('/api/local/products/', {**self.values(), 'image': file}, HTTP_X_CSRFTOKEN=self.token)
        self.assertEqual(response.status_code, 400)

    def test_valid_image_saved(self):
        self.login()
        data = io.BytesIO()
        Image.new('RGB', (2, 2), color='green').save(data, format='PNG')
        file = SimpleUploadedFile('sample.png', data.getvalue(), content_type='image/png')
        with tempfile.TemporaryDirectory(prefix='sp01-test-media-') as directory, override_settings(MEDIA_ROOT=directory):
            response = self.client.post('/api/local/products/', {**self.values(), 'image': file}, HTTP_X_CSRFTOKEN=self.token)
            self.assertEqual(response.status_code, 201, response.content)
            product = Producto.objects.get(pk=response.json()['id'])
            self.assertTrue(product.imagen.storage.exists(product.imagen.name))

    def test_logout_revokes_session(self):
        self.login()
        self.assertEqual(self.client.delete('/api/local/session/', HTTP_X_CSRFTOKEN=self.token).status_code, 200)
        self.assertEqual(self.client.get('/api/local/products/').status_code, 403)
