from django.urls import path
from . import views

app_name = 'menu'
urlpatterns = [
    path('', views.log_in, name='log-in'), path('salir/', views.log_out, name='log-out'),
    path('productos/', views.producto_list, name='home'), path('productos/crear/', views.producto_create, name='producto-create'),
    path('productos/<int:pk>/', views.producto_detail, name='producto-detail'),
    path('productos/<int:pk>/editar/', views.producto_update, name='producto-edit'),
    path('productos/<int:pk>/eliminar/', views.producto_delete, name='producto-delete'),
]
