import json

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import DatabaseError, IntegrityError, transaction
from django.db.models import F
from django.http import HttpResponse, JsonResponse
from django.urls import path
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_http_methods

from .api import csrf_token
from django.db.models.deletion import ProtectedError
from .models import Categoria, Local, Producto


def error(status, code, message):
    return JsonResponse({"codigo": code, "mensaje": message}, status=status)


def invalid_session():
    return error(401, "SESION_INVALIDA", "Revisa tus credenciales o vuelve a iniciar sesión.")


def body(request):
    try:
        value = json.loads(request.body)
    except (ValueError, UnicodeDecodeError):
        return {}
    return value if isinstance(value, dict) else {}


@never_cache
@require_http_methods(["POST"])
def registro(request):
    if request.user.is_authenticated:
        return error(409, "SESION_ACTIVA", "Cierra tu sesión antes de crear otra cuenta.")
    data = body(request)
    if set(data) != {"correo", "contrasena"} or not all(isinstance(v, str) for v in data.values()):
        return error(400, "DATOS_INVALIDOS", "Ingresa tu correo y contraseña.")
    User = get_user_model()
    email = User.normalize_username(data["correo"].strip()).lower()
    password = data["contrasena"]
    try:
        validate_email(email)
        User._meta.get_field("username").clean(email, None)
    except ValidationError:
        return error(400, "CORREO_INVALIDO", "Ingresa un correo válido de hasta 150 caracteres.")
    try:
        validate_password(password, User(username=email, email=email))
    except ValidationError:
        return error(400, "CLAVE_INVALIDA", "Usa al menos 8 caracteres.")
    if not password.strip() or len(password) > 128:
        return error(400, "CLAVE_INVALIDA", "Usa hasta 128 caracteres y evita usar solo espacios.")
    try:
        with transaction.atomic():
            user = User.objects.create_user(username=email, email=email, password=password)
    except IntegrityError:
        if not User.objects.filter(username=email).exists():
            raise
        return error(409, "CORREO_REGISTRADO", "Este correo ya está registrado. Inicia sesión.")
    login(request, user)
    return JsonResponse({"usuario_id": user.pk, "local_id": None, "rol": "cliente"}, status=201)


@never_cache
@require_http_methods(["GET", "POST", "DELETE"])
def sesion(request):
    if request.method == "POST":
        data = body(request)
        email, password = data.get("correo"), data.get("contrasena")
        if not isinstance(email, str) or not isinstance(password, str):
            return invalid_session()
        user = authenticate(request, username=email.strip().lower(), password=password)
        if user is None:
            return invalid_session()
        login(request, user)
    if not request.user.is_authenticated:
        return invalid_session()
    if request.method == "DELETE":
        logout(request)
        return HttpResponse(status=204)
    local_id = Local.objects.filter(encargado=request.user).values_list("id", flat=True).first()
    return JsonResponse({"usuario_id": request.user.pk, "local_id": local_id,
                         "rol": "encargado" if local_id else "cliente"})


@never_cache
@transaction.non_atomic_requests
@require_http_methods(["GET", "PATCH", "POST", "DELETE"])
def menu(request, pk=None):
    if not request.user.is_authenticated:
        return invalid_session()
    local = Local.objects.filter(encargado=request.user).first()
    if local is None:
        return error(403, "ROL_NO_PERMITIDO", "Este panel requiere una cuenta de encargado.")
    scoped = Producto.objects.filter(local=local)
    rows = scoped.values("id", "local_id", "categoria_id", "precio", "disponible", nombre=F("name"))
    if pk is None:
        if request.method == "POST":
            data = body(request)
            name = data.get("nombre")
            if (set(data) != {"nombre", "categoria_id", "precio", "disponible"}
                    or not isinstance(name, str) or not 1 <= len(name.strip()) <= 150
                    or type(data["precio"]) is not int or not 100 <= data["precio"] <= 1000000
                    or type(data["disponible"]) is not bool or type(data["categoria_id"]) is not int
                    or not 0 < data["categoria_id"] < 2**31
                    or not Categoria.objects.filter(pk=data["categoria_id"]).exists()):
                return error(400, "DATOS_INVALIDOS", "Revisa el nombre, categoría, precio y disponibilidad.")
            product = scoped.create(local=local, name=name.strip(), categoria_id=data["categoria_id"],
                                    precio=data["precio"], disponible=data["disponible"])
            return JsonResponse(rows.get(pk=product.pk), status=201)
        if request.method != "GET":
            return HttpResponse(status=405, headers={"Allow": "GET"})
        return JsonResponse(list(rows), safe=False)
    missing = error(404, "NO_ENCONTRADO", "Producto no encontrado.")
    if request.method == "DELETE":
        try:
            deleted, _ = scoped.filter(pk=pk).delete()
        except ProtectedError:
            return error(409, "PRODUCTO_CON_HISTORIAL", "Este producto tiene pedidos. Puedes pausarlo.")
        return HttpResponse(status=204) if deleted else missing
    if request.method == "POST":
        return HttpResponse(status=405)
    if request.method == "GET":
        product = rows.filter(pk=pk).first()
        return JsonResponse(product) if product else missing
    data = body(request)
    if set(data) == {"disponible"}:
        if type(data["disponible"]) is not bool:
            return error(400, "DATOS_INVALIDOS", "La disponibilidad debe ser verdadera o falsa.")
    elif set(data) == {"precio"}:
        price = data["precio"]
        if type(price) is not int or not 100 <= price <= 1000000:
            return error(400, "DATOS_INVALIDOS", "Ingresa un precio entero entre $100 y $1.000.000.")
    else:
        return error(400, "DATOS_INVALIDOS", "Envía un único cambio de precio o disponibilidad.")
    try:
        with transaction.atomic():
            if not scoped.filter(pk=pk).update(**data):
                return missing
            product = rows.get(pk=pk)
    except DatabaseError:
        return error(503, "TEMPORALMENTE_NO_DISPONIBLE", "No se pudo guardar. Vuelve a intentarlo.")
    return JsonResponse(product)


urlpatterns = [
    path("registro/", registro),
    path("csrf/", csrf_token), path("sesion/", sesion),
    path("panel/productos/", menu), path("panel/productos/<int:pk>/", menu),
]
