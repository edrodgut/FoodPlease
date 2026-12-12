# FoodPlease · Contenedores del MVP

Capítulo 6 · Entrega 7 · 11 de diciembre de 2026. La revisión parte del C1 del commit `2d1c20b`. La vista `C2_Contenedores` describe la arquitectura propuesta para que un local publique su oferta y reciba el pedido que el cliente confirmó. La vista `C2_Prototipo` documenta las tres interfaces ejecutadas en la entrega 6.

![Contenedores del MVP de FoodPlease](C2_Contenedores.svg)

## Catálogo de aplicaciones y datos

| Elemento del DSL | Responsabilidad y datos | Decisión, estado y punto por verificar |
|---|---|---|
| Panel web de locales · `sistema.panel` | El encargado mantiene el menú desde una aplicación web adaptable y consulta los pedidos dirigidos a su local. Envía cambios de producto y lee la respuesta de la API. | ADR01, ADR03 y ADR06. La GUI React/Tailwind ya se recorrió en el prototipo. Verificar que una escritura del panel reaparezca en una lectura independiente. |
| Web de clientes · `sistema.clientesWeb` | Consulta la oferta, prepara un carrito de un local, presenta el importe y permite confirmar y volver a abrir la compra. | ADR01, ADR02 y ADR04. El prototipo usa React/Tailwind con Vite. La versión integrada debe leer la oferta publicada por el local y presentar el importe aceptado por el servidor. |
| Aplicación móvil de clientes · `sistema.clientesMovil` | Ofrece el mismo recorrido de negocio desde un dispositivo móvil. Consume el catálogo y las operaciones de pedido de la misma API. | ADR01–ADR02. La presentación web móvil está probada localmente. Queda por seleccionar y probar el framework híbrido y su acceso a la API desplegada. |
| API de FoodPlease · `sistema.api` | Resuelve la identidad, el rol y la propiedad. Valida la oferta, calcula el total y registra el pedido y sus líneas. Sirve el catálogo y los comprobantes autorizados. | ADR04–ADR06. Django y DRF son la base propuesta. SP01 respaldó parte del catálogo y el aislamiento en el experimento. Autenticación definitiva y concurrencia al confirmar quedan por precisar. |
| Base de datos compartida · `sistema.baseDatos` | Conserva cuentas, locales, catálogo, pedidos y líneas. El comprobante se obtiene de las cantidades y precios registrados al comprar. | ADR04–ADR06. Django accede mediante su ORM. SQLite fue utilizado en el experimento. El motor de despliegue queda pendiente. |

La separación entre panel, web y móvil permite distribuir cada interfaz de forma independiente. Django concentra las reglas que deben cumplirse aunque una solicitud se origine fuera de esas pantallas. En C2 cada flecha hacia la API identifica una dependencia de aplicación. La entrada HTTPS común se detalla como infraestructura en `D1_API_Gateway`.

## Contratos preliminares

| Origen y destino | Entrada | Respuesta esperada y condición de acceso |
|---|---|---|
| Web o móvil → API · catálogo | Local elegido y filtro de categoría | Devuelve productos disponibles y precios vigentes. Al refrescar, ambos canales deben ver el mismo cambio publicado. |
| Panel → API · gestión de menú | Identidad del encargado, datos del producto y operación solicitada | Django determina el local de la cuenta. Devuelve el resultado de crear, cambiar, pausar, reactivar o eliminar un producto autorizado. Una operación ajena deja intacto el registro. |
| Web o móvil → API · confirmación | Identidad del cliente, productos de un local, cantidades y precios presentados | Django verifica disponibilidad y precio vigente. Un cambio de importe requiere reconfirmación. Si la compra se acepta, devuelve número, total y estado «Recibido» después de la escritura. |
| Web, móvil o panel → API · lectura del pedido | Identidad y número de pedido, o consulta del listado del local | El cliente obtiene su comprobante y el encargado accede a pedidos de su local. El mismo límite rige en listado y detalle. |
| API → base de datos · persistencia | Identidad resuelta, cambios autorizados de catálogo o pedido con sus líneas | Escritura conjunta del pedido y sus líneas. Una lectura posterior devuelve el importe histórico incluso si el catálogo cambió. |

Los intercambios de las interfaces con Django se proponen en HTTPS/JSON. El formato exacto de las rutas, las credenciales, los errores y el mecanismo de consistencia se definirán al especificar los contratos.

## Trazabilidad con los incrementos

| Recorrido, flujo y capacidad | Aplicaciones y datos involucrados | Criterio observable y sustento |
|---|---|---|
| VS01 · F1 · CAP01–CAP03 | Panel → API → base. Web y móvil consultan la API. | CA01–CA03. A modifica el precio y ambos canales leen el importe actualizado. Las peticiones de B se rechazan. ADR01–ADR06 y evidencia parcial de SP01. |
| VS02 · F1 · CAP02–CAP03 | Panel y ambos canales de clientes comparten el catálogo mediante la API. | CA03. Pausar, reactivar y eliminar un producto de prueba actualiza la oferta visible y conserva el menú del otro local. ADR02, ADR04 y ADR05. |
| VS03 · F2 · CAP01, CAP03–CAP05 | Web o móvil prepara el carrito. La API consulta los productos y registra la compra en la base. | CA04–CA06. Dos unidades a $4.900 generan un pedido por $9.800. Si el precio cambia antes de confirmar, se solicita aceptación del nuevo total. ADR02, ADR04–ADR06. |
| VS04 · F3 · CAP01, CAP05–CAP06 | Cliente y encargado consultan por separado el pedido guardado, mediante la misma API. | CA05, CA07 y CA08. Coinciden número, cantidades y total. El pedido sobrevive al reinicio de la API y su detalle queda limitado a las cuentas autorizadas. ADR04–ADR06. |

## Ruta de construcción de INC01

1. Preparar dos locales y cuentas de ambos roles. Integrar en el panel la creación y edición de un producto propio, aprovechando los modelos y permisos ensayados en SP01.
2. Sustituir la lectura de datos de demostración por una consulta del catálogo en web y móvil. Cambiar el precio desde el panel y comprobar ambos canales en sesiones independientes.
3. Probar pausa, reactivación, eliminación y rechazo de cambios por otro local. Repetir sobre la versión desplegada, incluyendo la compilación híbrida, y conservar la evidencia P01–P03 y P09 definida en el capítulo 3.

## Validación y transferencia

Se validó el DSL con Structurizr y se exportó a JSON. Se comparó la vista C1 con la del capítulo 5. Para C2 se comprobaron dos actores, cinco contenedores y siete relaciones dirigidas: tres de uso de interfaces, tres de acceso a la API y una de persistencia. La figura SVG se generó desde esa vista y se inspeccionó su legibilidad. La guía de reproducción está en el [README](README_Arquitectura.md). Las pruebas funcionales de los incrementos y la revisión humana del autor siguen pendientes.

**Capítulo 7, C3 selectivo.** Priorizar primero la API Django. La gestión de menú exige explicar dónde se resuelve el local autorizado. La confirmación y consulta de pedidos exigen precisar qué componente valida el precio, cuál registra la transacción y cómo se filtra el comprobante por titular o local. En segundo término, revisar el panel para documentar la transición entre las acciones simuladas y los resultados reales de la API.

**Capítulo 8, vistas dinámicas.** Modelar la publicación de un nuevo precio y su lectura desde ambos canales, la reconfirmación ante un cambio de precio y la consulta posterior del comprobante desde cliente y local.

Fuentes del proyecto: ficha MVP01 v0.1, plan de incrementos v0.1, decisiones ADR01–ADR06, resultado parcial de SP01 y guía C4 Model DecidArch, capítulo 6, secciones 6.15–6.17. La publicación acumulada de esta revisión y de su antecedente del capítulo 5 en GitHub queda pendiente.
