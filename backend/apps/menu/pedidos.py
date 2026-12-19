import json
from uuid import UUID
from django.utils import timezone
from django.db import OperationalError, transaction
from django.http import JsonResponse
from django.urls import path
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_http_methods
from .models import Local, Producto, Pedido, LineaPedido
from .panel_v1 import body, error, invalid_session


def receipt(order):
    removal = {}
    if order.eliminado_en:
        removal = {"eliminado_por": order.eliminado_por, "eliminado_en": order.eliminado_en,
                   "motivo": order.motivo, "comentario": order.comentario}
    return {"id": order.pk, "local_id": order.local_id, **removal,
            "estado": "Eliminado" if removal else "Recibido", "moneda": "CLP",
            "total": order.total, "lineas": [{"producto_id": line.producto_id, "cantidad": line.cantidad,
            "precio_unitario": line.precio_unitario} for line in order.lineas.all()]}


def confirm(request):
    payload = body(request)
    lines = payload.get("lineas")
    try:
        key = UUID(request.headers.get("Idempotency-Key", ""))
    except ValueError:
        return error(400, "DATOS_INVALIDOS", "Falta una clave de confirmación válida.")
    invalid = error(400, "DATOS_INVALIDOS", "Revisa productos y cantidades del carrito.")
    if set(payload) != {"lineas"} or not isinstance(lines, list) or not 1 <= len(lines) <= 100:
        return invalid
    ids = set()
    for line in lines:
        if not isinstance(line, dict) or set(line) != {"producto_id", "cantidad", "precio_visto"}:
            return invalid
        if any(type(v) is not int or not 1 <= v <= 2147483647 for v in line.values()):
            return invalid
        if line["producto_id"] in ids or line["cantidad"] > 999:
            return invalid
        ids.add(line["producto_id"])
    try:
        with transaction.atomic():
            prior = Pedido.objects.filter(cliente=request.user, clave=key).first()
            if prior:
                if prior.solicitud != payload:
                    return error(409, "CLAVE_REUTILIZADA", "Este intento ya corresponde a otro carrito.")
                if prior.eliminado_en:
                    return error(409, "PEDIDO_ELIMINADO", "El pedido original fue eliminado. Revisa tu carrito antes de volver a confirmar.")
                return JsonResponse(receipt(prior))
            products = Producto.objects.in_bulk(ids)
            quotes = []
            total = 0
            for line in lines:
                product = products.get(line["producto_id"])
                if product is None or not product.disponible:
                    return JsonResponse({"codigo":"PRODUCTO_INDISPONIBLE","mensaje":"Retira el producto no disponible.",
                                         "producto_id":line["producto_id"]}, status=409)
                quotes.append({"producto_id": product.pk, "cantidad":line["cantidad"], "precio_unitario":product.precio})
                total += product.precio * line["cantidad"]
            locales = {p.local_id for p in products.values()}
            if len(locales) != 1:
                return invalid
            if any(q["precio_unitario"] != l["precio_visto"] for q,l in zip(quotes, lines)):
                return JsonResponse({"codigo":"PRECIO_MODIFICADO","lineas_actuales":quotes,
                                     "total_actual":total,"moneda":"CLP"}, status=409)
            order = Pedido.objects.create(cliente=request.user, local_id=locales.pop(), clave=key,
                                          solicitud=payload, total=total)
            LineaPedido.objects.bulk_create([LineaPedido(pedido=order, **q) for q in quotes])
            result = receipt(order)
        return JsonResponse(result, status=201)
    except OperationalError:
        return error(503, "TEMPORALMENTE_NO_DISPONIBLE", "Reintenta la misma confirmación.")


MOTIVOS = [
    "Stock agotado",
    "Distancia excesiva o fuera de cobertura",
    "Local cerrado",
    "Capacidad de cocina agotada",
    "Problema técnico en el local",
    "Pedido duplicado",
    "Solicitud del cliente",
    "Otro",
]


@require_http_methods(["GET"])
def motivos(request):
    return JsonResponse(MOTIVOS, safe=False)


def eliminar(request, records, pk, panel):
    try:
        data = json.loads(request.body or b"{}")
    except (ValueError, UnicodeDecodeError):
        data = None
    if not isinstance(data, dict) or (not panel and data):
        return error(400, "DATOS_INVALIDOS", "Revisa los datos de eliminación.")
    reason = data.get("motivo", "")
    comment = data.get("comentario", "")
    if panel:
        if reason not in MOTIVOS or set(data) - {"motivo", "comentario"}:
            return error(400, "MOTIVO_INVALIDO", "Selecciona un motivo válido.")
        if (not isinstance(comment, str) or len(comment) > 300
                or (reason == "Otro") != bool(comment.strip())):
            return error(400, "COMENTARIO_INVALIDO", "Solo Otro requiere un comentario de hasta 300 caracteres.")
    # La primera solicitud conserva su motivo aunque ambas partes actúen a la vez.
    scoped = records.filter(pk=pk)
    try:
        changed = scoped.filter(eliminado_en__isnull=True).update(
            eliminado_en=timezone.now(), eliminado_por="local" if panel else "cliente",
            motivo=reason, comentario=comment.strip())
    except OperationalError:
        return error(503, "TEMPORALMENTE_NO_DISPONIBLE", "No se pudo eliminar. Inténtalo nuevamente.")
    if not changed:
        if scoped.exists():
            return error(409, "PEDIDO_ELIMINADO", "El pedido ya fue eliminado.")
        return error(404, "NO_ENCONTRADO", "Pedido no encontrado.")
    return JsonResponse(receipt(scoped.get()))


@never_cache
@transaction.non_atomic_requests
@require_http_methods(["GET", "POST", "DELETE"])
def orders(request, pk=None, panel=False):
    if not request.user.is_authenticated:
        return invalid_session()
    local = Local.objects.filter(encargado=request.user).first()
    if panel != bool(local):
        return error(403, "ROL_NO_PERMITIDO", "La cuenta no corresponde a este canal.")
    if request.method == "POST":
        if pk or panel:
            return error(405,"METODO_INVALIDO","Esta consulta solo admite lectura.")
        return confirm(request)
    records = Pedido.objects.filter(local=local) if panel else Pedido.objects.filter(cliente=request.user)
    if request.method == "DELETE":
        if pk is None:
            return error(405, "METODO_INVALIDO", "Selecciona un pedido.")
        return eliminar(request, records, pk, panel)
    if pk is None and request.GET.get("incluir_eliminados") != "1":
        records = records.filter(eliminado_en__isnull=True)
    records = records.prefetch_related("lineas").order_by("-id")
    if pk is None:
        return JsonResponse([receipt(x) for x in records], safe=False)
    order = records.filter(pk=pk).first()
    return JsonResponse(receipt(order)) if order else error(404,"NO_ENCONTRADO","Pedido no encontrado.")


urlpatterns = [path("panel/pedidos/motivos/", motivos), path("pedidos/", orders), path("pedidos/<int:pk>/", orders),
               path("panel/pedidos/", orders, {"panel":True}), path("panel/pedidos/<int:pk>/", orders, {"panel":True})]
