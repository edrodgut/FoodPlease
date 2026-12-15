from uuid import uuid4
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.db import OperationalError
from django.core.management import call_command
from apps.menu.models import Pedido, Producto
from .test_catalog_v1 import DOCS


class PedidosTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_lab", DOCS / "paquetes/VS01/datos.json")
        cls.customer = get_user_model().objects.get(pk=201)
        cls.other = get_user_model().objects.create_user("otra")

    def setUp(self):
        self.client.force_login(self.customer)
        self.key = str(uuid4())
        self.lines = [{"producto_id": 41, "cantidad": 2, "precio_visto": 4500}]

    def buy(self):
        return self.client.post("/api/v1/pedidos/", {"lineas": self.lines},
                                content_type="application/json", HTTP_IDEMPOTENCY_KEY=self.key)

    def test_reconfirm_replay_and_history(self):
        Producto.objects.filter(pk=41).update(precio=4900)
        conflict = self.buy()
        self.assertEqual((conflict.status_code, conflict.json()["total_actual"]), (409,9800))
        self.assertFalse(Pedido.objects.exists())
        self.lines[0]["precio_visto"] = 4900
        order = self.buy()
        self.assertEqual((order.status_code,order.json()["total"]), (201,9800))
        Producto.objects.filter(pk=41).update(precio=5100, disponible=False)
        replay = self.buy()
        self.assertEqual((replay.status_code,replay.json()), (200,order.json()))
        self.lines[0]["cantidad"] = 1
        self.assertEqual(self.buy().json()["codigo"],"CLAVE_REUTILIZADA")
        self.assertEqual(Pedido.objects.count(), 1)
        self.client.force_login(get_user_model().objects.get(pk=101))
        self.assertEqual(self.client.delete("/api/v1/panel/productos/41/").status_code,409)
        self.assertEqual(self.client.get("/api/v1/panel/pedidos/").json(),[order.json()])
        self.client.force_login(get_user_model().objects.get(pk=102))
        self.assertEqual(self.client.get("/api/v1/panel/pedidos/").json(),[])
        self.client.force_login(self.other)
        self.assertEqual(self.client.get(f"/api/v1/pedidos/{order.json()['id']}/").status_code,404)

    def test_paused_mixed_duplicate_and_empty(self):
        self.lines.append({"producto_id":42,"cantidad":1,"precio_visto":6200})
        self.assertEqual(self.buy().status_code,400)
        self.lines[1]=self.lines[0].copy()
        self.assertEqual(self.buy().status_code,400)
        self.lines.pop()
        Producto.objects.filter(pk=41).update(disponible=False)
        self.assertEqual(self.buy().json()["codigo"],"PRODUCTO_INDISPONIBLE")
        self.lines.clear()
        self.assertEqual(self.buy().status_code,400)
        self.assertFalse(Pedido.objects.exists())

    def test_partial_failure_rolls_back(self):
        with patch("apps.menu.pedidos.LineaPedido.objects.bulk_create",side_effect=OperationalError):
            self.assertEqual(self.buy().status_code,503)
        self.assertFalse(Pedido.objects.exists())
        self.assertEqual(self.buy().status_code,201)
