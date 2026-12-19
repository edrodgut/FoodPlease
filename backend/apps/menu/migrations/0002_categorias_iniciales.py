from django.db import migrations


def cargar_categorias(apps, schema_editor):
    Categoria = apps.get_model('menu', 'Categoria')
    categorias = Categoria.objects.using(schema_editor.connection.alias)
    for nombre in ('Platos', 'Bebidas', 'Postres'):
        categorias.get_or_create(name=nombre)


class Migration(migrations.Migration):
    dependencies = [('menu', '0001_initial')]
    operations = [migrations.RunPython(cargar_categorias, migrations.RunPython.noop)]
