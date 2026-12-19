from unittest.mock import patch
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.db import OperationalError
from django.test import Client, TestCase

from .test_catalog_v1 import DOCS
from apps.menu.models import Producto


class PanelTests(TestCase):
    session = '/api/v1/sesion/'
    product = '/api/v1/panel/productos/41/'

    @classmethod
    def setUpTestData(cls):
        call_command('seed_lab', DOCS / 'paquetes/VS01/datos.json')
        with patch('apps.menu.management.commands.cuentas_lab.getpass', return_value='test-only-password'):
            call_command('cuentas_lab')
        customer = get_user_model().objects.get(pk=201)
        customer.username = 'cliente@foodplease.demo'
        customer.set_password('test-only-password')
        customer.save()

    def test_cuentas_predefinidas(self):
        for name, local in [("a", 1), ("b", 2), ("cliente", None)]:
            field = "usuario" if local is None else "correo"
            response = self.write("post", self.session, {
                field: name + "@foodplease.demo", "contrasena": "test-only-password",
            })
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json()["local_id"], local)
            self.assertEqual(response.json()["rol"], "encargado" if local else "cliente")
            self.client.logout()

    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)

    def write(self, method, url, data=None):
        token = self.client.get('/api/v1/csrf/').json()['csrfToken']
        return getattr(self.client, method)(url, data, content_type='application/json', HTTP_X_CSRFTOKEN=token)

    def login(self, alias):
        return self.write('post', self.session, {'correo': alias+'@foodplease.demo', 'contrasena':'test-only-password'})

    def test_session_and_logout(self):
        self.assertEqual(self.client.get(self.session).status_code, 401)
        self.assertEqual(self.write('post', self.session, {'correo':'a@foodplease.demo','contrasena':'incorrecta'}).status_code, 401)
        self.assertEqual(self.client.post(self.session, {}).status_code, 403)
        identity = {'usuario_id':101,'rol':'encargado','local_id':1}
        self.assertEqual(self.login('a').json(), identity)
        self.assertEqual(self.client.get(self.session).json(), identity)
        self.assertEqual(self.write('delete', self.session).status_code, 204)
        self.assertEqual(self.client.get(self.session).status_code, 401)

    def test_owner_price_and_public_read(self):
        self.login('a')
        original = self.client.get(self.product).json()
        self.assertEqual(original['precio'], 4500)
        self.assertEqual(self.client.patch(self.product, {'precio':4900}, content_type='application/json').status_code, 403)
        saved = self.write('patch', self.product, {'precio':4900})
        self.assertEqual(saved.json(), {**original, 'precio':4900})
        public = Client().get('/api/v1/productos/?local_id=1&categoria_id=3').json()
        self.assertEqual(public, [saved.json()])

    def test_access_scope(self):
        self.assertEqual(self.write('patch', self.product, {'precio':7300}).status_code, 401)
        self.assertEqual(self.login('cliente').json()['rol'], 'cliente')
        self.assertEqual(self.write('patch', self.product, {'precio':7300}).status_code, 403)
        self.login('b')
        self.assertEqual([p['id'] for p in self.client.get('/api/v1/panel/productos/').json()], [42])
        missing = self.client.get('/api/v1/panel/productos/999/')
        denied = self.write('patch', self.product, {'precio':7300})
        self.assertEqual((denied.status_code, denied.json()), (404, missing.json()))
        self.assertEqual(Producto.objects.get(pk=41).precio, 4500)

    def test_failed_writes_keep_price(self):
        self.login('a')
        for data in ({'precio':99}, {'precio':4900,'local_id':2}, {'precio':True}, {'precio':'4900'}):
            self.assertEqual(self.write('patch', self.product, data).status_code, 400)
        # El fallo se inyecta únicamente en el proceso de prueba.
        with patch('django.db.models.query.QuerySet.update', side_effect=OperationalError):
            self.assertEqual(self.write('patch', self.product, {'precio':7300}).status_code, 503)
        self.assertEqual(Producto.objects.get(pk=41).precio, 4500)

    def test_pause_and_reactivate_are_idempotent_and_preserve_price(self):
        self.login('a')
        original = self.client.get(self.product).json()
        for available in (False, False, True, True):
            expected = {**original, 'disponible': available}
            self.assertEqual(self.write('patch', self.product, {'disponible': available}).json(), expected)
            self.assertEqual(self.client.get('/api/v1/panel/productos/').json(), [expected])
            self.assertEqual(self.client.get('/api/v1/productos/?local_id=1').json(), [expected] if available else [])
        self.assertEqual(Producto.objects.get(pk=42).precio, 6200)

    def test_availability_validation_and_ownership(self):
        self.login('b')
        self.assertEqual(self.write('patch', self.product, {'disponible': False}).status_code, 404)
        self.login('a')
        for invalid in (0, 'false', None):
            self.assertEqual(self.write('patch', self.product, {'disponible': invalid}).status_code, 400)
        self.assertEqual(self.write('patch', self.product, {'disponible': False, 'local_id': 2}).status_code, 400)
        self.assertTrue(Producto.objects.get(pk=41).disponible)
