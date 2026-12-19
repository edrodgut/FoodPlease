# API REST de FoodPlease

[Volver al README](../README.md) · [Consultar locales en Railway](https://foodplease-production-04001ab2.up.railway.app/api/v1/locales/)

El registro de clientes está disponible en desarrollo y pendiente de publicación en Railway.

Las rutas de la tabla son relativas a `/api/v1/`. Las operaciones de escritura utilizan una cookie de sesión cuando corresponde y protección CSRF. Obtén el token con `GET csrf/`, conserva las cookies y envía el valor de `csrfToken` en la cabecera `X-CSRFToken`. Obtén un token nuevo después de iniciar sesión.

| Operación | Método y ruta | Acceso |
|---|---|---|
| Consultar locales y oferta disponible | `GET locales/`, `GET productos/?local_id=1&categoria_id=3` | Público. El filtro de categoría es opcional. |
| Crear una cuenta de cliente | `POST registro/` | Sin sesión activa. Recibe `usuario` (alias ficticio de 3 a 30 caracteres, empieza con una letra y admite A-Z, a-z, 0-9 y guion bajo) y `contrasena` (8 a 128 caracteres). Devuelve 201 e inicia sesión. Renueva el token CSRF después del registro. |
| Iniciar, consultar y cerrar sesión | `POST sesion/`, `GET sesion/`, `DELETE sesion/` | El inicio recibe `usuario` y `contrasena`. También admite `correo` como identificador para las cuentas existentes. |
| Listar o crear productos | `GET panel/productos/`, `POST panel/productos/` | Encargado. El servidor asigna el local desde la sesión. |
| Consultar, actualizar o eliminar un producto | `GET`, `PATCH`, `DELETE panel/productos/{id}/` | Encargado del local. Cada PATCH modifica `precio` o `disponible`. Un producto con pedidos puede pausarse; la eliminación devuelve 409. |
| Confirmar una compra | `POST pedidos/` | Cliente autenticado. Requiere `Idempotency-Key` con un UUID. |
| Consultar pedidos propios | `GET pedidos/`, `GET pedidos/{id}/` | Cliente titular. |
| Consultar pedidos recibidos | `GET panel/pedidos/`, `GET panel/pedidos/{id}/` | Encargado del local destinatario. |

## Registro con alias

Envía únicamente estos dos campos de texto a `POST /api/v1/registro/` con `Content-Type: application/json` y el token CSRF. La confirmación de contraseña se comprueba en el formulario.

```json
{
  "usuario": "Pizza_42",
  "contrasena": "SoloPrueba_42"
}
```

El servidor elimina los espacios exteriores del alias y lo convierte a minúsculas antes de validar el patrón `[a-z][a-z0-9_]{2,29}` sobre el valor completo. Guarda `pizza_42` como nombre de usuario y deja vacío el campo de correo.

| HTTP | Código o resultado | Acción del cliente |
| --- | --- | --- |
| 201 | Sesión iniciada con `usuario_id`, `rol` igual a `cliente` y `local_id` igual a `null` | Conserva la cookie y renueva el token CSRF antes de la siguiente escritura. |
| 400 | `DATOS_INVALIDOS` | Envía solo `usuario` y `contrasena`. El registro rechaza el campo `correo`. |
| 400 | `ALIAS_INVALIDO` | Revisa el formato. No se admite `@`, ni siquiera para cuentas ficticias. |
| 400 | `CLAVE_INVALIDA` | Usa de 8 a 128 caracteres y evita contraseñas compuestas solo por espacios. |
| 409 | `ALIAS_REGISTRADO` | Inicia sesión o elige otro alias. |
| 409 | `SESION_ACTIVA` | Cierra la sesión antes de registrar otra cuenta. |

Para las [cuentas predefinidas](../README.md#cuentas-de-prueba), usa `POST /api/v1/sesion/` con el identificador completo. El panel sigue usando el campo `correo` para iniciar sesión.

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

## Eliminación de pedidos

La eliminación lógica es definitiva y conserva el comprobante. Requiere sesión y token CSRF. El servidor determina el actor y el local por la sesión.

- Cliente titular · `DELETE /api/v1/pedidos/{id}/` sin cuerpo o con `{}`.
- Encargado del local destinatario · `DELETE /api/v1/panel/pedidos/{id}/` con un motivo de `GET /api/v1/panel/pedidos/motivos/`. Ejemplo de cuerpo JSON para un caso especial: `{"motivo":"Otro","comentario":"Corte de agua"}`. El comentario es obligatorio solo para Otro, admite hasta 300 caracteres y es visible para ambas partes.
- Respuesta 200 · Comprobante con estado `Eliminado`, `eliminado_en`, `eliminado_por`, `motivo` y `comentario`. Los listados devuelven solo activos por defecto. Añade `?incluir_eliminados=1` para consultar ambos estados.
- Errores · 400 para datos inválidos, 401 sin sesión, 403 para rol incorrecto, 404 para un pedido ajeno o inexistente. Eliminar de nuevo o repetir la confirmación original de un pedido eliminado devuelve 409 con `PEDIDO_ELIMINADO`.
