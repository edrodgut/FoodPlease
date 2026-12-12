from getpass import getpass

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction


class Command(BaseCommand):
    help = "Configura las contraseñas de las dos cuentas ficticias de VS01."

    @transaction.atomic
    def handle(self, **options):
        users = get_user_model().objects
        for pk, alias, email in ((101, "encargado_A", "a@foodplease.demo"),
                                 (102, "encargado_B", "b@foodplease.demo"),
                                 (201, "cliente", "cliente@foodplease.demo")):
            account = users.filter(pk=pk, username__in=[alias, email]).first()
            if not account:
                raise CommandError("Primero carga la semilla de VS01.")
            password = getpass(f"Contraseña de laboratorio para {email} (mínimo 8 caracteres): ")
            if len(password) < 8 or getpass("Repite la contraseña: ") != password:
                raise CommandError("Revisa la longitud y la confirmación. No se guardaron cambios.")
            account.username = account.email = email
            account.set_password(password)
            account.save(update_fields=["username", "email", "password"])
        self.stdout.write("Cuentas de laboratorio configuradas.")
