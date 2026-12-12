from django.urls import include, path
from rest_framework.routers import DefaultRouter
from . import api

router = DefaultRouter()
router.register('local/products', api.ProductViewSet, basename='local-products')
urlpatterns = [path('csrf/', api.csrf_token), path('local/session/', api.session),
               path('catalog/', api.catalog), path('', include(router.urls))]
