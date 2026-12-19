import json
from django.contrib.auth import authenticate, login, logout
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.csrf import csrf_protect, ensure_csrf_cookie
from django.views.decorators.http import require_http_methods
from rest_framework import permissions, serializers, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from .models import Categoria, Local, Producto


def owned_local(user):
    local = Local.objects.filter(encargado=user).first()
    if not local:
        raise PermissionDenied('Esta cuenta no tiene un local asignado.')
    return local


class IsLocal(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user.is_authenticated and Local.objects.filter(encargado=request.user).exists())


@ensure_csrf_cookie
@require_http_methods(['GET'])
def csrf_token(request):
    return JsonResponse({'csrfToken': get_token(request)})


@csrf_protect
@require_http_methods(['GET', 'POST', 'DELETE'])
def session(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
        except (ValueError, UnicodeDecodeError):
            return JsonResponse({'error': 'Solicitud inválida.'}, status=400)
        if not isinstance(data, dict):
            return JsonResponse({'error': 'Solicitud inválida.'}, status=400)
        email, password = data.get('email'), data.get('password')
        if not isinstance(email, str) or not isinstance(password, str) or len(email) > 254 or len(password) > 200:
            return JsonResponse({'error': 'Revisa tu correo y contraseña.'}, status=400)
        # Las cuentas del spike usan el correo como username. Django verifica las contraseñas.
        user = authenticate(request, username=email.strip().lower(), password=password)
        if user is None:
            return JsonResponse({'error': 'Correo o contraseña incorrectos.'}, status=401)
        if not Local.objects.filter(encargado=user).exists():
            return JsonResponse({'error': 'Esta cuenta no tiene un local asignado.'}, status=403)
        login(request, user)
    elif request.method == 'DELETE':
        logout(request)
        return JsonResponse({'success': True})
    if not request.user.is_authenticated:
        return JsonResponse({'error': 'Debes iniciar sesión.'}, status=403)
    local = Local.objects.filter(encargado=request.user).first()
    if local is None:
        return JsonResponse({'error': 'Esta cuenta no tiene un local asignado.'}, status=403)
    return JsonResponse({'userName': request.user.get_full_name() or request.user.username,
        'restaurant': {'name': local.name, 'category': 'Local gastronómico', 'address': local.direccion}})


class ProductSerializer(serializers.ModelSerializer):
    id = serializers.CharField(read_only=True)
    name = serializers.CharField(min_length=2, max_length=100)
    price = serializers.IntegerField(source='precio', min_value=100, max_value=1000000)
    category = serializers.CharField(source='categoria', max_length=60)
    description = serializers.CharField(source='descripcion', min_length=10, max_length=600)
    available = serializers.BooleanField(source='disponible', required=False)
    image = serializers.ImageField(source='imagen', required=False)
    updatedAt = serializers.DateTimeField(source='updated', read_only=True)

    class Meta:
        model = Producto
        fields = ('id', 'name', 'price', 'category', 'description', 'available', 'image', 'updatedAt')

    def to_internal_value(self, data):
        if set(data.keys()) - {'name', 'price', 'category', 'description', 'available', 'image'}:
            raise serializers.ValidationError({'detail': 'La solicitud contiene campos no permitidos.'})
        return super().to_internal_value(data)

    def validate_image(self, image):
        if image.size > 800000 or image.image.format not in {'JPEG', 'PNG', 'WEBP'}:
            raise serializers.ValidationError('Usa JPG, PNG o WebP de máximo 800 KB.')
        return image

    def normalize_category(self, values):
        if 'categoria' in values:
            name = values['categoria'].strip()
            values['categoria'] = Categoria.objects.filter(name__iexact=name).first() or Categoria.objects.create(name=name)
        return values

    def create(self, validated_data):
        return super().create(self.normalize_category(validated_data))

    def update(self, instance, validated_data):
        return super().update(instance, self.normalize_category(validated_data))


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [permissions.IsAuthenticated, IsLocal]
    http_method_names = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options']

    def get_queryset(self):
        return Producto.objects.filter(local=owned_local(self.request.user)).select_related('categoria').order_by('-updated', '-pk')

    def perform_create(self, serializer):
        serializer.save(local=owned_local(self.request.user))


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def catalog(request):
    products = Producto.objects.filter(disponible=True).select_related('categoria', 'local')
    return Response([{**ProductSerializer(p, context={'request': request}).data, 'restaurant': p.local.name} for p in products])
