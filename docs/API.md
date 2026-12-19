# API REST de FoodPlease

[Volver al README](../README.md) · [Consultar locales en Railway](https://foodplease-production-04001ab2.up.railway.app/api/v1/locales/)

El registro de clientes está disponible en desarrollo y pendiente de publicación en Railway.

Las rutas de la tabla son relativas a `/api/v1/`. Las operaciones de escritura utilizan una cookie de sesión cuando corresponde y protección CSRF. Obtén el token con `GET csrf/`, conserva las cookies y envía el valor de `csrfToken` en la cabecera `X-CSRFToken`. Obtén un token nuevo después de iniciar sesión.

| Operación | Método y ruta | Acceso |
|---|---|---|
| Consultar locales y oferta disponible | `GET locales/`, `GET productos/?local_id=1&categoria_id=3` | Público. El filtro de categoría es opcional. |
| Crear una cuenta de cliente | `POST registro/` | Sin sesión activa. Recibe `correo` y `contrasena` (8 a 128 caracteres). Devuelve 201 e inicia sesión. Renueva el token CSRF después del registro. |
| Iniciar, consultar y cerrar sesión | `POST sesion/`, `GET sesion/`, `DELETE sesion/` | El inicio recibe `correo` y `contrasena`. |
| Listar o crear productos | `GET panel/productos/`, `POST panel/productos/` | Encargado. El servidor asigna el local desde la sesión. |
| Consultar, actualizar o eliminar un producto | `GET`, `PATCH`, `DELETE panel/productos/{id}/` | Encargado del local. Cada PATCH modifica `precio` o `disponible`. Un producto con pedidos puede pausarse; la eliminación devuelve 409. |
| Confirmar una compra | `POST pedidos/` | Cliente autenticado. Requiere `Idempotency-Key` con un UUID. |
| Consultar pedidos propios | `GET pedidos/`, `GET pedidos/{id}/` | Cliente titular. |
| Consultar pedidos recibidos | `GET panel/pedidos/`, `GET panel/pedidos/{id}/` | Encargado del local destinatario. |

## Confirmación y cambios de precio

Para confirmar dos unidades del producto 41 a $4.900, el cliente envía este cuerpo a `POST /api/v1/pedidos/`:

```json
{
  "lineas": [
    { "producto_id": 41, "cantidad": 2, "precio_visto": 4900 }
  ]
}
```

Si la oferta sigue vigente, la API responde **201** con el número de pedido, las líneas aceptadas y el total de **$9.800**. Si el precio cambió antes de aceptar, responde **409** con `PRECIO_MODIFICADO` y la cotización actualizada. El cliente debe revisar el total y confirmar de nuevo. Si el producto está pausado, la API devuelve `PRODUCTO_INDISPONIBLE`.

Una edición posterior del menú conserva los $9.800 en el comprobante. Si se pierde la respuesta de una compra ya aceptada, repetir la petición con la misma cuenta, clave y cuerpo devuelve **200** con el pedido original. Reutilizar esa clave para un cuerpo distinto devuelve **409** con `CLAVE_REUTILIZADA`.
