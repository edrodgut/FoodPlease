# Protocolo de navegación y evidencias

Las pantallas se identificaron en el código del mockup. Las acciones de esta tabla están pendientes de comprobación visual en navegador; una compilación correcta no reemplaza esa comprobación.

Ejecuta primero la interfaz correspondiente según README. Utiliza datos ficticios. Para repetir un recorrido desde cero, abre una ventana privada; localStorage pertenece al navegador y al puerto de cada interfaz.

| ID | Interfaz | Acción | Resultado esperado | Estado visual |
| --- | --- | --- | --- | --- |
| N01 | Clientes móvil/web | Abrir Inicio | Cuatro restaurantes y sus productos de demostración; sin enlace al panel | Pendiente |
| N02 | Clientes móvil/web | Abrir un restaurante | Nombre, descripción y menú del restaurante seleccionado | Pendiente |
| N03 | Clientes móvil/web | Abrir un producto desde su menú | Detalle, precio, cantidad e indicaciones | Pendiente |
| N04 | Clientes móvil/web | Añadir producto | Carrito con cantidad e importe de prueba | Pendiente |
| N05 | Clientes móvil/web | Confirmar pedido desde carrito | Vista de dirección, resumen y pago de prueba | Pendiente |
| N06 | Clientes móvil/web | Hacer pedido de prueba | Seguimiento ilustrativo; ningún cobro ni envío real | Pendiente |
| N07 | Clientes móvil/web | Simular siguiente etapa | Cambio de etapa en el seguimiento y retorno al menú al finalizar | Pendiente |
| N08 | Clientes móvil/web | Explorar, buscar y cambiar categoría | Resultados filtrados y alternancia restaurantes/platos | Pendiente |
| N09 | Clientes móvil/web | Perfil → acceso → registro/recuperación | Formularios y retorno al menú; mensajes de simulación | Pendiente |
| N10 | Clientes móvil/web | Acceso de prueba con correo ficticio y contraseña de al menos seis caracteres → continuar | Perfil de prueba; sin cuenta real | Pendiente |
| N11 | Clientes móvil/web | Marcar favorito → Perfil → Tus favoritos | Producto marcado en la lista de favoritos | Pendiente |
| N12 | Locales | Abrir acceso → desplegar demostración → Burger Theory → entrar | Menú del local de prueba; sin enlace a clientes | Pendiente |
| N13 | Locales | Buscar y filtrar productos | Lista coherente con los filtros y sin desbordamientos | Pendiente |
| N14 | Locales | Nuevo producto → cerrar | Editor abierto y retorno al menú sin modificaciones | Pendiente |
| N15 | Locales | Completar formulario de nuevo producto → guardar | Confirmación de navegación; producto no persistido | Pendiente |
| N16 | Locales | Editar un producto → cerrar | Editor precargado y retorno al menú | Pendiente |
| N17 | Locales | Eliminar → Conservar; luego Eliminar → confirmar | Diálogo cancelable y confirmación simulada; producto conservado | Pendiente |
| N18 | Locales | Cerrar sesión | Regreso al acceso de demostración | Pendiente |
| N19 | Las tres | Cambiar tamaño de ventana, usar Tab y Enter | Controles utilizables; móvil conserva el ancho de teléfono y panel se adapta | Pendiente |

## Evidencias sugeridas para el informe

Seleccionar capturas representativas, no todas las pantallas: Inicio móvil, restaurante o producto, carrito/confirmación, vista web amplia y panel de locales con editor. Para cada captura registrar interfaz, acción previa y qué demuestra. Añadir la URL del repositorio y evidencia del commit inicial después de publicar.

Registrar por recorrido: fecha, equipo/navegador, resultado observado, captura si corresponde e incidencia. Los resultados automáticos están separados en VERIFICACION.md. No declarar aprobada la navegación basándose solo en lectura de código.
