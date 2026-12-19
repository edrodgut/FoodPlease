"""Carga los datos iniciales de VS01 una sola vez en una base de laboratorio."""
from pathlib import Path
import json
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from apps.menu.models import Local, Producto

class Command(BaseCommand):
    help = "Carga datos ficticios en un laboratorio vacío."

    def add_arguments(self, parser):
        parser.add_argument("fixture", type=Path)

    @transaction.atomic
    def handle(self, fixture, **options):
        user = get_user_model()
        if Local.objects.exists() or Producto.objects.exists() or user.objects.exists():
            raise CommandError("La base contiene datos. Se conserva su contenido.")
        data = json.loads(fixture.read_text(encoding="utf-8"))
        owners = {}
        for alias, item in data["cuentas"].items():
            account = user.objects.create_user(username=alias, pk=item["usuario_id"])
            if item["local_id"] is not None:
                owners[item["local_id"]] = account.pk
        for row in data["locales"]:
            Local.objects.create(pk=row["id"], name=row["nombre"], encargado_id=owners[row["id"]])
        for row in data["productos"]:
            Producto.objects.create(pk=row["id"], name=row["nombre"], local_id=row["local_id"],
                                    categoria_id=row["categoria_id"], disponible=row["disponible"],
                                    precio=row["precio"])
        self.stdout.write("VS01: tres cuentas ficticias, dos locales y dos productos.")
