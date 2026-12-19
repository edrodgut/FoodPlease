from django.contrib.auth import get_user_model
from django.test import Client, TestCase


class RegistroTests(TestCase):
    url = "/api/v1/registro/"
    data = {"correo": " Ana@Example.org ", "contrasena": "UnaClave4321"}

    def post(self, **changes):
        return self.client.post(self.url, self.data | changes, content_type="application/json")

    def test_cliente(self):
        response = self.post()
        self.assertEqual(response.status_code, 201)
        user = get_user_model().objects.get(username="ana@example.org")
        self.assertFalse(user.is_staff or user.is_superuser)
        self.assertEqual(response.json(), {"usuario_id": user.pk, "local_id": None, "rol": "cliente"})
        self.assertEqual(self.client.get("/api/v1/sesion/").json(), response.json())
        self.assertEqual(self.client.get("/api/v1/panel/productos/").status_code, 403)
        self.assertEqual(self.post(correo="otro@example.org").status_code, 409)
        self.client.logout()
        self.assertEqual(self.post(correo="ana@example.org").status_code, 409)
        self.assertEqual(get_user_model().objects.count(), 1)
        login = self.client.post("/api/v1/sesion/", self.data, content_type="application/json")
        self.assertEqual(login.json(), response.json())

    def test_datos_invalidos(self):
        for changes in [dict(correo="sin-arroba"), dict(contrasena="corta"),
                        dict(contrasena=" " * 8), dict(rol="encargado"), dict(correo=None)]:
            self.assertEqual(self.post(**changes).status_code, 400)
        self.assertFalse(get_user_model().objects.exists())

    def test_csrf(self):
        client = Client(enforce_csrf_checks=True)
        self.assertEqual(client.post(self.url, self.data, content_type="application/json").status_code, 403)
        token = client.get("/api/v1/csrf/").json()["csrfToken"]
        response = client.post(self.url, self.data, content_type="application/json", HTTP_X_CSRFTOKEN=token)
        self.assertEqual(response.status_code, 201)
