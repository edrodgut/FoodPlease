from django import forms

from .models import Producto


class ProductoForm(forms.ModelForm):
    class Meta:
        model = Producto
        fields = ('name', 'precio', 'categoria', 'disponible')
        widgets = {'precio': forms.NumberInput(attrs={'min': 1, 'step': 1})}


class LoginForm(forms.Form):
    username = forms.CharField(label='Usuario')
    password = forms.CharField(widget=forms.PasswordInput, label='Contraseña')
