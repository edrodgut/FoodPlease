from django.db.models import F
from django.http import JsonResponse
from django.urls import path
from django.views.decorators.http import require_safe

from .models import Local, Producto


@require_safe
def locales(request):
    rows = Local.objects.order_by("pk").values("id", nombre=F("name"))
    return JsonResponse(list(rows), safe=False)


@require_safe
def productos(request):
    filters = {}
    for key in ("local_id", "categoria_id"):
        if key == "categoria_id" and key not in request.GET:
            continue
        value = request.GET.get(key, "")
        if not value.isascii() or not value.isdecimal() or len(value) > 19 or not 0 < int(value) <= 2**63 - 1:
            return JsonResponse({"codigo": "DATOS_INVALIDOS", "mensaje": f"{key} debe ser un entero positivo."}, status=400)
        filters[key] = int(value)
    if not Local.objects.filter(pk=filters["local_id"]).exists():
        return JsonResponse({"codigo": "NO_ENCONTRADO", "mensaje": "Local inexistente."}, status=404)
    rows = Producto.objects.filter(disponible=True, **filters).values(
        "id", "local_id", "categoria_id", "precio", "disponible", nombre=F("name")
    )
    return JsonResponse(list(rows), safe=False)


urlpatterns = [path("locales/", locales), path("productos/", productos)]
