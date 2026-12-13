from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.shortcuts import get_object_or_404, redirect, render
from django.views.decorators.http import require_POST

from .forms import LoginForm, ProductoForm
from .models import Local, Producto


def log_in(request):
    form = LoginForm(request.POST if request.method == 'POST' else None)
    if request.method == 'POST' and form.is_valid():
        user = authenticate(request, **form.cleaned_data)
        if user is None:
            form.add_error(None, 'Usuario o contraseña incorrectos.')
        elif not Local.objects.filter(encargado=user).exists():
            form.add_error(None, 'Esta cuenta necesita un local asignado.')
        else:
            login(request, user)
            return redirect('menu:home')

    return render(request, 'menu/login.html', {'form': form})


@login_required
@require_POST
def log_out(request):
    logout(request)
    return redirect('menu:log-in')


def producto_del_encargado(usuario, pk):
    return get_object_or_404(
        Producto.objects.select_related('categoria'),
        pk=pk,
        local__encargado=usuario,
    )


@login_required
def producto_list(request):
    local = get_object_or_404(Local, encargado=request.user)
    productos = Producto.objects.filter(local=local).select_related('categoria')
    solo_disponibles = request.GET.get('disponibles') == '1'
    if solo_disponibles:
        productos = productos.filter(disponible=True)

    return render(request, 'menu/index.html', {
        'local': local,
        'productos': productos,
        'solo_disponibles': solo_disponibles,
    })


@login_required
def producto_detail(request, pk):
    producto = producto_del_encargado(request.user, pk)
    return render(request, 'menu/detail.html', {'producto': producto})


@login_required
def producto_create(request):
    local = get_object_or_404(Local, encargado=request.user)
    form = ProductoForm(request.POST if request.method == 'POST' else None)
    if request.method == 'POST' and form.is_valid():
        producto = form.save(commit=False)
        producto.local = local
        producto.save()
        return redirect('menu:home')

    return render(request, 'menu/form.html', {
        'form': form,
        'titulo': 'Agregar producto',
    })


@login_required
def producto_update(request, pk):
    producto = producto_del_encargado(request.user, pk)
    form = ProductoForm(
        request.POST if request.method == 'POST' else None,
        instance=producto,
    )
    if request.method == 'POST' and form.is_valid():
        form.save()
        return redirect('menu:home')

    return render(request, 'menu/form.html', {
        'form': form,
        'titulo': 'Editar producto',
    })


@login_required
def producto_delete(request, pk):
    producto = producto_del_encargado(request.user, pk)
    if request.method == 'POST':
        producto.delete()
        return redirect('menu:home')

    return render(request, 'menu/confirm_delete.html', {'producto': producto})
