from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

admin.site.site_header = 'Administración de FoodPlease'
urlpatterns = [path('api/v1/', include('apps.menu.pedidos')), path('api/v1/', include('apps.menu.panel_v1')), path('api/v1/', include('apps.menu.catalog_v1')), path('admin/', admin.site.urls), path('api/', include('apps.menu.api_urls')),
               path('legacy/', include('apps.menu.urls'))] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
