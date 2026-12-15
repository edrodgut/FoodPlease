"""Ejecutar con el intérprete del laboratorio desde una copia con la semilla VS01."""
import os
import sys
from contextlib import ExitStack
from pathlib import Path
from tempfile import TemporaryDirectory
from concurrent.futures import ThreadPoolExecutor
from threading import Event
from unittest.mock import patch
from uuid import uuid4

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root / 'lab/sp01/backend'))
with TemporaryDirectory() as tmp, ExitStack() as cleanup:
    os.environ.update(DJANGO_SETTINGS_MODULE='crud.settings', SP01_DATABASE=str(Path(tmp)/'control.sqlite3'))
    import django
    django.setup()
    from django.contrib.auth import get_user_model
    from django.core.management import call_command
    from django.db import connections
    from django.test import Client
    from apps.menu.models import Producto, LineaPedido, Pedido
    cleanup.callback(connections.close_all)
    call_command('migrate', verbosity=0)
    call_command('seed_lab', root/'docs/arquitectura/paquetes/VS01/datos.json')
    customer, owner = Client(), Client()
    customer.force_login(get_user_model().objects.get(pk=201))
    owner.force_login(get_user_model().objects.get(pk=101))
    Producto.objects.filter(pk=41).update(precio=4900)
    writing, editing = Event(), Event()
    original = LineaPedido.objects.bulk_create

    def pause_at_write(lines):
        writing.set()
        assert editing.wait(5)
        return original(lines)

    key = str(uuid4())
    def buy():
        try:
            return customer.post('/api/v1/pedidos/', {'lineas':[{'producto_id':41,'cantidad':2,'precio_visto':4900}]},
                                 content_type='application/json', HTTP_IDEMPOTENCY_KEY=key)
        finally:
            connections.close_all()

    def edit():
        assert writing.wait(5)
        from django.db import connection
        def signal_sql(execute, sql, params, many, context):
            if sql.startswith('BEGIN IMMEDIATE'):
                editing.set()
            return execute(sql, params, many, context)
        try:
            with connection.execute_wrapper(signal_sql):
                return owner.patch('/api/v1/panel/productos/41/', {'precio':5100}, content_type='application/json')
        finally:
            connections.close_all()

    with patch.object(LineaPedido.objects, 'bulk_create', side_effect=pause_at_write), ThreadPoolExecutor(2) as pool:
        a, b = pool.submit(buy), pool.submit(edit)
        confirmed, updated = a.result(), b.result()
    assert (confirmed.status_code, confirmed.json()['total']) == (201, 9800)
    assert (updated.status_code, updated.json()['precio']) == (200, 5100)
    assert buy().json() == confirmed.json() and Pedido.objects.count() == 1

print('OK: 2 × $4.900; edición concurrente a $5.100; reintento conserva el pedido.')
