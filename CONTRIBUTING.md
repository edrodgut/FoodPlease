# Contribuir a FoodPlease

Sigue la [guía de instalación local](README.md#inicio-rápido) para preparar el catálogo y las cuentas de prueba. Usa la base local para crear pedidos y modificar productos. Evita ejecutar pruebas de escritura contra Railway.

## Antes de abrir un pull request

1. Describe el problema y el resultado que debería observar el cliente o el encargado.
2. Incluye una prueba de regresión si el cambio afecta a la API. Si modifica una respuesta, actualiza la [referencia HTTP](docs/API.md).
3. Ejecuta la [compilación y las pruebas](README.md#compilación-y-pruebas). Indica qué verificaste y qué quedó pendiente.
4. Para cambios visuales, adjunta capturas de las interfaces afectadas sin credenciales ni datos personales.

## Verificación del registro y del acceso

Usa datos ficticios en el entorno local. Las pruebas automatizadas están en [test_registro.py](backend/tests/test_registro.py) y [test_panel_v1.py](backend/tests/test_panel_v1.py).

1. Registra un alias nuevo en web. Comprueba que se inicia la sesión de cliente y que el panel de locales queda restringido.
2. Cierra la sesión. Intenta registrar el mismo alias con otras mayúsculas y comprueba que se rechaza el duplicado. Prueba también un alias con `@`.
3. Inicia sesión desde la vista móvil con el alias original y la contraseña de prueba.
4. Comprueba las [tres cuentas predefinidas](README.md#cuentas-de-prueba). Verifica que cada encargado acceda a su local y que la cuenta de cliente conserve su rol.

## Verificación del flujo de pedidos

Abre el panel y la aplicación de clientes en perfiles de navegador separados para mantener las sesiones independientes.

- Agrega un producto al carrito y cambia su precio desde el panel. Comprueba que el cliente pueda revisar el nuevo total antes de confirmar.
- Confirma una vez y compara el número de pedido y el total en las dos interfaces.
- Modifica el precio de nuevo y verifica que ambos comprobantes conserven el importe aceptado.
