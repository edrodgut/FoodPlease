# FoodPlease · Diseño de contratos del MVP

Capítulo 10 · Entrega 7 · Base de trabajo `d7fa2aa`. Versión contractual propuesta 0.1. El primer recorrido de integración es VS01: el encargado A edita un precio y dos sesiones independientes, una web y otra móvil, leen el valor guardado. Las operaciones de pedidos anticipan el contrato de INC02.

## Operaciones y obligaciones

Prefijo propuesto `/api/v1`, cuerpos y respuestas JSON, identificadores enteros positivos y precios unitarios en pesos chilenos enteros. Los nombres de objetos remiten a [los esquemas](contratos/esquemas.json). Las colecciones devuelven listas, incluida la lista vacía.

| Bloque | Operación y entrada | Resultado y efecto |
|---|---|---|
| BC01 · Identidad | POST /sesion/ con correo y contraseña de una cuenta de prueba; GET /sesion/ con credencial; DELETE /sesion/ para cerrar | POST y GET devuelven 200 con usuario_id, rol (cliente o encargado) y local_id (nulo para cliente). DELETE devuelve 204 e invalida el acceso asociado. El servidor obtiene el alcance desde la cuenta. Credenciales erróneas o sesión inválida: 401. Transporte de credenciales pendiente. |
| BC02 · Edición del menú | PATCH /panel/productos/{id}/ con EditarPrecio para VS01. Requiere encargado autenticado y producto propio. | 200 con Producto persistido. Identidad, categoría y disponibilidad se conservan al editar solo el precio. Para la pausa o reactivación se propone el mismo PATCH con disponible booleano. |
| BC02 · Resto del menú | GET /panel/productos/ y GET /panel/productos/{id}/; POST /panel/productos/ con nombre, categoria_id, precio, disponible; DELETE /panel/productos/{id}/ | Listado y detalle propios, 200. Alta 201 con Producto y local asignado por el servidor. Baja 204 para producto de prueba sin pedidos. La política de baja para productos con historial queda abierta. |
| BC03 · Consulta | GET /locales/ devuelve lista de objetos con id y nombre. GET /productos/?local_id=1 permite filtrar también por categoria_id. | 200 con Catalogo de productos disponibles del local. Un local existente sin coincidencias devuelve []. Se propone lectura pública. Los dos canales utilizan el mismo contrato. |
| BC04 · Carrito | Operaciones internas agregar, ajustar cantidad, quitar y confirmar. Cada línea contiene producto_id, cantidad positiva y precio_visto. | Mantener un local por carrito y una línea por producto. El carrito vacío impide confirmar. Conservar las líneas al producirse un fallo previo al envío. Una reconfirmación requiere una acción expresa del cliente. |
| BC05 · Confirmación | POST /pedidos/ con Confirmar y encabezado Idempotency-Key. Requiere cliente autenticado, líneas de un único local y productos disponibles. | 201 con Pedido después del commit. El servidor obtiene titular, local y precios, calcula suma de cantidad × precio y guarda cabecera y líneas en conjunto. Devuelve 409 ante cambio de oferta, sin crear pedido. |
| BC06 · Lectura | GET /pedidos/{id}/ para el titular; GET /panel/pedidos/ y GET /panel/pedidos/{id}/ para el local autorizado. | 200 con Pedido o lista de Pedido. Leer número, local, líneas y total históricos, incluso después de reiniciar la API. El alcance se aplica a listado y detalle antes de devolver datos. |

## Primer contrato de extremo a extremo

**Preparación.** Producto 41, local A (id 1), categoría 3, disponible, precio inicial $4.500. Preparar también encargado B y cliente. El panel envía la petición con la credencial de A y, si se usan cookies, con la protección CSRF acordada.

~~~http
PATCH /api/v1/panel/productos/41/
Content-Type: application/json

{"precio":4900}
~~~

El servidor resuelve el local de la cuenta, busca el producto dentro de ese alcance, valida el cuerpo y guarda la edición. La respuesta esperada es 200:

~~~json
{"id":41,"local_id":1,"categoria_id":3,"nombre":"Hamburguesa","precio":4900,"disponible":true}
~~~

Web y móvil recargan `GET /api/v1/productos/?local_id=1&categoria_id=3`. Ambas respuestas deben contener ese objeto. Repetir el PATCH con la cuenta de B devuelve 404. Volver a leer desde A debe mostrar $4.900. El panel conserva los datos del editor ante errores y solo indica éxito después de la escritura.

**Compatibilidad con SP01.** El experimento usó las rutas relativas local/products y catalog, campos como price y available, e identificadores serializados como texto. La interfaz v1 aquí propuesta usa nombres españoles e identificadores numéricos. La implementación debe adaptar los serializadores y consumidores o proporcionar un adaptador explícito. Se propone mantener inicialmente el intervalo del spike, $100 a $1.000.000 por unidad, sujeto a confirmación como regla comercial. La representación Producto define los campos mínimos de este recorrido; cualquier ampliación para imágenes o descripción deberá versionarse en el esquema y sus ejemplos.

## Fallos, concurrencia y reintentos

| Situación | Respuesta propuesta | Estado esperado |
|---|---|---|
| Precio fuera de rango, tipo incorrecto, cantidad inválida, líneas duplicadas o intento de asignar local_id | 400 DATOS_INVALIDOS | Se conserva el estado anterior. |
| Ausencia de credencial o rol incompatible | 401 SESION_INVALIDA o 403 ROL_NO_PERMITIDO, respectivamente | Acceso rechazado. |
| ID inexistente o ajeno para una cuenta del rol correcto | 404 NO_ENCONTRADO, misma forma para ambas causas | El objeto queda fuera de su consulta. |
| Producto pausado antes de aceptar | 409 PRODUCTO_INDISPONIBLE con el identificador afectado | BC04 permite corregir el carrito. |
| Precio cambiado antes de aceptar | 409 con Reconfirmar, líneas cotizadas y total vigente | El cliente puede aceptar de nuevo. El servidor revalida en cada nuevo intento. |
| Fallo de almacenamiento antes del commit | 503 TEMPORALMENTE_NO_DISPONIBLE cuando sea posible responder | Reversión completa. Se conserva el carrito. |

Para errores ordinarios usar Error con codigo y mensaje. Para indisponibilidad, la respuesta propuesta amplía ese objeto con producto_id; para precio modificado usar el esquema específico Reconfirmar. Una falla de transporte puede dejar al cliente sin respuesta aun cuando el pedido se haya creado.

**Regla acordada.** El servidor fija los precios al aceptar la compra. Si aceptó dos unidades a $4.900, conservará $9.800 aunque el catálogo se modifique a $5.100 antes de emitir el comprobante. Si el cambio fue efectivo antes de aceptar, se presenta $10.200. La aplicación debe garantizar un orden coherente entre ambas operaciones. La técnica de aislamiento depende del motor de datos.

**Propuesta para respuesta perdida.** BC04 genera una clave UUID por intento de confirmación y la conserva junto al cuerpo enviado. Un reintento de resultado incierto usa la misma clave y el mismo cuerpo. BC05 autentica primero, busca por cliente y clave, y si ya existe una compra aceptada devuelve 200 con el mismo Pedido histórico antes de volver a comparar precios. Una restricción única por cliente y clave y la escritura transaccional del vínculo con el pedido deben cubrir solicitudes simultáneas. Si esa clave ya completada llega con otro cuerpo, se propone 409 CLAVE_REUTILIZADA. Tras una respuesta explícita de precio cambiado o al editar el carrito, la siguiente confirmación utiliza una clave nueva. En el MVP se propone conservar las claves aceptadas mientras exista el pedido. El mecanismo y los casos de carrera deben probarse antes de habilitar reintentos automáticos.

## Pruebas de contrato previstas

| Prueba y fuente | Estímulo | Oráculo independiente |
|---|---|---|
| P01 / CA01 · BC01 | Acceso válido, credenciales erróneas, cierre y nueva consulta privada | Rol y local correctos; rechazo posterior al cierre. |
| P02 / CA02 · BC01–BC02 | A edita; B, cliente y anónimo intentan modificar el mismo ID; A envía precio inválido | 200, 404, 403, 401 y 400 respectivamente. Una nueva lectura confirma el último precio válido. |
| P03 / CA03 · BC02–BC03 | Web y móvil consultan por local/categoría; A pausa, reactiva y elimina un producto sin pedidos | Catálogo y panel coherentes tras cada recarga. Menú de B intacto. |
| P04 y P10 / CA04, NFR05 · BC04 | Carrito vacío o mixto, ajuste de cantidad y corte previo al envío | Subtotal verificable, carrito recuperable y ninguna compra nueva. |
| P05–P06 / CA05–CA06 · BC04–BC05 | Pausa, precio anterior a la aceptación y edición durante la escritura | Cero pedidos en rechazos. Importe histórico de $9.800 si ese fue el total aceptado. |
| Extensión propuesta de P05 · BC05 | Perder respuesta posterior al commit, cambiar el catálogo y repetir la misma solicitud; repetir en paralelo | Un único registro por clave. Mismo número y total para el primer resultado y su recuperación. |
| P07–P08 / CA07–CA08 · BC01, BC06 | Consultar desde dos clientes y dos locales y reiniciar el proceso de la API | Titular y local destinatario recuperan el mismo detalle. Las cuentas ajenas no lo reciben. |

## Estado de revisión y transferencia

Los esquemas ejecutables y [ejemplos positivos y negativos](contratos/ejemplos.json) cubren la edición de precio y los mensajes principales de catálogo y pedidos. Para reproducir su comprobación, ejecutar `python verificar_ejemplos.py` en la carpeta contratos con jsonschema instalado. Esta comprobación es estructural. Las pruebas HTTP, autorización, consistencia transaccional y persistencia quedan planificadas para la implementación.

El alcance, la independencia de canales y la regla del precio aceptado provienen de las decisiones anteriores. Rutas, nombres, códigos HTTP, límites de precio y política de reintento son propuestas revisables. Antes de implementar BC01 deben elegirse el mecanismo de credenciales y sus controles para navegador y dispositivo híbrido. Antes de cerrar BC05 deben decidirse mecanismo de concurrencia y almacenamiento de claves. Para INC01 se puede preparar desde ahora un paquete con las dos cuentas de local, producto inicial, solicitud PATCH, lecturas de catálogo y casos de rechazo. La revisión del autor sigue pendiente.

Referencias del proyecto: [bloques del capítulo 9](Bloques_Constructivos.md), [escenarios del capítulo 8](Vistas_Dinamicas.md) y [guía metodológica, sección 10.15](https://chatgpt.com/library?file_id=libfile_736195fee3508191890a473e1b8d17d7&account_id=personal).
