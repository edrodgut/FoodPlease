# FoodPlease · Componentes del MVP

Capítulo 7 · Entrega 7 · Proyecto individual · 11 de diciembre de 2026. Base C2: commit `2b4672d`. El [workspace](FoodPlease.dsl) contiene las vistas reproducibles y el [README](README_Arquitectura.md) indica cómo exportarlas.

## Selección de contenedores

| Contenedor C2 | Tratamiento en C3 | Motivo y riesgo |
|---|---|---|
| API Django | Profundizar mediante C3_API_Django y C3_Pedidos. | Los recorridos comparten tres reglas críticas: propiedad del menú, validez del importe al comprar y lectura del comprobante por sus dos partes autorizadas. |
| Panel web de locales | Conservar C3_GestionMenu para la entrega 6. Documentar la transición al MVP. | El panel de demostración confirma acciones en memoria. En el MVP, el editor deberá mostrar éxito tras la respuesta de Django y releer los datos guardados. El acceso demo deberá dar paso a la identidad verificada del encargado. |
| Web de clientes | Mantener al nivel C2 en esta revisión. | CAP03–CAP06 pueden explicarse mediante los contratos con la API. Profundizar si el manejo del carrito y la reconfirmación introducen estados de interfaz difíciles de verificar. |
| Móvil de clientes | Mantener al nivel C2 en esta revisión. | Comparte el recorrido y sus reglas con la web. Revisar la selección si la prueba híbrida revela problemas de sesión o reanudación exclusivos del dispositivo. |
| Base de datos | Representar como almacén en C2 y dependencia de los componentes persistentes. | La preocupación actual es qué datos deben sobrevivir al reinicio. El motor y los mecanismos de concurrencia requieren una decisión posterior. |

## INC01 · Publicación y consulta del menú

El encargado A puede cambiar un producto de su local aunque el encargado B conozca el mismo identificador. Para hacer cumplir esa regla, Django resuelve primero el local asociado a la cuenta y ejecuta la operación sobre los productos de ese local. Los clientes de web y móvil leen la misma oferta disponible cuando actualizan el catálogo.

| Componente dentro de sistema.api | Interfaz conceptual, dependencia y efecto |
|---|---|
| `seguridad` · Autenticación y autorización | Recibe la identidad acreditada y la operación solicitada. Determina cliente o local autorizado. Consulta la asociación con el local cuando corresponde. Para operaciones privadas, una identidad o rol inválido impide continuar. |
| `gestionProductos` · Gestión del menú | Recibe la operación y los datos del editor. Obtiene el alcance de seguridad, valida los campos y consulta o escribe mediante modelos. La creación asigna el local en el servidor. La edición y la baja buscan el producto dentro de ese local. |
| `validacion` · Validación y serialización | Recibe los campos editables. Comprueba precio, categoría y disponibilidad con las reglas del modelo. Devuelve datos válidos o errores de campo al panel. |
| `modelos` · Modelos del menú | Expone consultas sobre Local, Categoria y Producto mediante el ORM. Persiste los cambios autorizados y suministra la oferta vigente al catálogo y a la confirmación. |
| `catalogo` · Consulta del catálogo | Recibe local y filtros; consulta la oferta publicable en modelos. Devuelve los productos disponibles para ambos canales de clientes. |
| `administracion` · Administración inicial | Apoyo para preparar cuentas, locales y categorías, sujeto a permisos administrativos. Se conserva en el modelo como dependencia de preparación EN01. La vista de INC01 se concentra en las acciones del cliente y del encargado. |

**Transición del panel.** El recorrido actual enlaza acceso de demostración, gestión del menú, catálogo de muestra, editor y confirmaciones locales. Al integrar INC01, el editor enviará la operación a gestión del menú por API. Ante un rechazo conservará los datos editables y mostrará el motivo. Una lectura desde otra sesión comprobará si se guardó el cambio. El detalle de los mensajes de error queda para los contratos.

## INC02 · Confirmación y consulta del pedido

| Componente dentro de sistema.api | Interfaz conceptual, dependencia y efecto |
|---|---|
| `confirmarPedido` · Confirmación | Recibe productos, cantidades y precios presentados. Requiere un cliente autenticado, carrito de un local y cantidades positivas. Consulta el menú, comprueba disponibilidad y calcula el importe en servidor. Coordina la transacción y devuelve el número después de guardar. |
| `registroPedidos` · Registro histórico | Recibe la compra validada. Persiste cabecera y líneas juntas, con número, titular, local, estado, cantidad, precio unitario aceptado y total. Recupera el detalle histórico mediante el ORM. |
| `consultarPedidos` · Consulta de pedidos | Recibe solicitud de listado o detalle. Obtiene el alcance de seguridad y consulta el registro por titular o por local destinatario. Aplica el filtro también cuando la petición incluye un número conocido. |

**Ejemplo de reconfirmación.** Si el cliente vio dos unidades a $4.900 y al confirmar cuestan $5.100, la respuesta debe presentar el nuevo total de $10.200. Ese intento deja el pedido sin registrar. Una nueva aceptación vuelve a verificar la oferta. Una vez confirmada la compra, una nueva edición del menú conserva los $10.200 del comprobante. Si el producto está pausado, el cliente debe corregir el carrito.

**Regla de negocio acordada.** Cuando el servidor acepta la confirmación e inicia el registro del pedido, fija el precio unitario aceptado de cada línea. Una edición posterior del menú se aplica al catálogo y a compras posteriores. El pedido en curso conserva su precio, incluso si la edición termina antes de que se emita el comprobante. Una edición efectiva antes de aceptar la confirmación sigue el flujo de reconfirmación. La decisión entre ambos casos debe realizarse de forma atómica para impedir un cambio entre la validación y la fijación del precio.

**Prueba de concurrencia prevista (extensión de P05 y P06).** El cliente confirma dos unidades a $4.900. Detener la ejecución de prueba después de aceptar ese precio y antes de finalizar la escritura. En otra sesión, el encargado solicita actualizar el precio a $5.100. Completar ambas operaciones. Verificar que cliente y encargado leen $9.800 en el comprobante y que una consulta nueva del catálogo muestra $5.100 por unidad. Repetir en orden inverso: si el cambio ya era efectivo al aceptar la solicitud, presentar $10.200 y esperar una nueva confirmación. El mecanismo de aislamiento depende del motor SQL elegido.

## Trazabilidad y pruebas previstas

| Recorrido | Flujo y capacidades | Componentes críticos | Evidencia y criterio futuro |
|---|---|---|---|
| VS01 · Publicar y consultar | F1 · CAP01–CAP03 | seguridad, gestionProductos, validacion, modelos, catalogo | ADR01–ADR06. SP01 aporta evidencia parcial sobre API, permisos y persistencia. P01–P03 comprobarán las sesiones, las escrituras ajenas rechazadas y la lectura desde ambos canales. |
| VS02 · Retirar y reactivar | F1 · CAP02–CAP03 | gestionProductos, seguridad, modelos, catalogo | ADR02, ADR04–ADR06. P03 comprobará pausa, reactivación y eliminación del producto de prueba con lecturas independientes. |
| VS03 · Preparar y confirmar | F2 · CAP01, CAP03–CAP05 | confirmarPedido, seguridad, modelos, registroPedidos | ADR02, ADR04–ADR06. P04–P06 y P10 cubrirán cantidades, total, precio modificado, producto pausado y pérdida de conexión antes del envío. |
| VS04 · Recibir y recuperar | F3 · CAP01, CAP05–CAP06 | consultarPedidos, seguridad, registroPedidos | ADR04–ADR05. P05, P07 y P08 compararán dos sesiones autorizadas, denegación al otro cliente y al otro local, y recuperación tras reiniciar la API. |

## Validación y cuestiones abiertas

Structurizr validó el DSL y exportó las ocho vistas. La comparación de los JSON de los capítulos 6 y 7 confirmó que se conservan las definiciones de las vistas de contexto, contenedores y despliegue. Se verificaron las dependencias del panel para modificar productos, de ambos clientes para confirmar y consultar, y del registro histórico para escribir en la base. Las vistas muestran responsabilidades propuestas. Los resultados de SP01 pertenecen al experimento del catálogo. Quedan pendientes las pruebas del MVP integrado y la revisión humana del autor. El trabajo individual no registra revisión por pares.

**Transferencia al capítulo 8.** Modelar en este orden tres interacciones:

1. El encargado publica un precio. La API autoriza y guarda el cambio. Un cliente recarga y obtiene el nuevo precio.
2. El cliente confirma, la API detecta un cambio de precio, el cliente acepta el nuevo importe y recibe el número tras la escritura. Incluir la salida alternativa por producto pausado.
3. Cliente y encargado consultan el mismo pedido desde sesiones distintas. Un segundo local intenta leerlo y recibe una denegación. Identificar el punto exacto donde se restringe la consulta.

Las rutas y códigos HTTP definitivos, el mecanismo de autenticación y el control de concurrencia quedan para la especificación de contratos y la validación técnica.

Fuentes: [C2 y contratos preliminares](C2_Contenedores.md), [ficha MVP01](https://chatgpt.com/library?file_id=libfile_ba3ae51ab1048191b97aa8f34ff3c75e&account_id=personal), [plan de incrementos](https://chatgpt.com/library?file_id=libfile_d7760ddd5e048191a3060c875ab95d9d&account_id=personal) y [guía metodológica, capítulo 7](https://chatgpt.com/library?file_id=libfile_736195fee3508191890a473e1b8d17d7&account_id=personal).
