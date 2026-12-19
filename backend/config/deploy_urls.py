from django.urls import include, path
from django.views.generic import RedirectView

urlpatterns = [
    path('', RedirectView.as_view(url='/web/', permanent=False)),
    path('api/v1/', include('apps.menu.catalog_v1')),
    path('api/v1/', include('apps.menu.panel_v1')),
    path('api/v1/', include('apps.menu.pedidos')),
]
