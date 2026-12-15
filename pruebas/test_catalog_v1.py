import json
from pathlib import Path

from django.core.management import call_command
from django.test import TestCase
from jsonschema import validate

from apps.menu.models import Producto

DOCS = Path(__file__).resolve().parents[1] / "docs/arquitectura"


class PublicCatalogTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_lab", DOCS / "paquetes/VS01/datos.json")

    def test_contract_examples(self):
        cases = json.loads((DOCS / "paquetes/VS01/escenarios.json").read_text())
        schema = json.loads((DOCS / "contratos/esquemas.json").read_text())
        for case in cases:
            if case["bloque"] != "BC03":
                continue
            with self.subTest(case=case["id"]):
                if case["id"] == "V13":
                    Producto.objects.filter(pk=41).update(precio=4900)
                response = self.client.get(case["ruta"])
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.json(), case["esperado"])
                validate(response.json(), {"$defs": schema["$defs"], "$ref": "#/$defs/Catalogo"})

    def test_visibility_and_filters(self):
        self.assertEqual(self.client.get("/api/v1/locales/").json(),
                         [{"id": 1, "nombre": "Local A"}, {"id": 2, "nombre": "Local B"}])
        base = "/api/v1/productos/"
        self.assertEqual(self.client.get(base, {"local_id": 1, "categoria_id": 2}).json(), [])
        Producto.objects.filter(pk=41).update(disponible=False)
        self.assertEqual(self.client.get(base, {"local_id": 1}).json(), [])
        for params in ({}, {"local_id": "abc"}, {"local_id": 1, "categoria_id": 0}):
            self.assertEqual(self.client.get(base, params).status_code, 400)
        self.assertEqual(self.client.get(base, {"local_id": 999}).status_code, 404)
        self.assertEqual(self.client.post(base).status_code, 405)
