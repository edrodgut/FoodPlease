from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models


class BaseName(models.Model):
    name = models.CharField(max_length=150, verbose_name='Nombre')
    created = models.DateTimeField(auto_now_add=True)
    updated = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True

    def __str__(self):
        return self.name


class Local(BaseName):
    direccion = models.CharField(max_length=200, blank=True, default='')
    encargado = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        verbose_name='Encargado',
    )

    class Meta:
        verbose_name_plural = 'Locales'


class Categoria(BaseName):
    class Meta:
        ordering = ('name',)
        verbose_name = 'Categoría de menú'
        verbose_name_plural = 'Categorías de menú'


class Producto(BaseName):
    descripcion = models.TextField(blank=True, default='', max_length=600)
    imagen = models.ImageField(upload_to='productos/%Y/%m/', blank=True)
    precio = models.PositiveIntegerField(
        verbose_name='Precio en CLP',
        validators=[MinValueValidator(1)],
    )
    categoria = models.ForeignKey(
        Categoria,
        on_delete=models.PROTECT,
        verbose_name='Categoría',
    )
    disponible = models.BooleanField(default=True, verbose_name='Disponible')
    local = models.ForeignKey(Local, on_delete=models.PROTECT)

    class Meta:
        ordering = ('name', 'pk')


class Pedido(models.Model):
    cliente = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    local = models.ForeignKey(Local, on_delete=models.PROTECT)
    clave = models.UUIDField()
    solicitud = models.JSONField()
    total = models.PositiveBigIntegerField()
    eliminado_en = models.DateTimeField(null=True, blank=True)
    eliminado_por = models.CharField(max_length=7, blank=True)
    motivo = models.CharField(max_length=64, blank=True)
    comentario = models.CharField(max_length=300, blank=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=["cliente", "clave"], name="pedido_por_intento")]


class LineaPedido(models.Model):
    pedido = models.ForeignKey(Pedido, related_name="lineas", on_delete=models.CASCADE)
    producto = models.ForeignKey(Producto, on_delete=models.PROTECT)
    cantidad = models.PositiveIntegerField()
    precio_unitario = models.PositiveIntegerField()
