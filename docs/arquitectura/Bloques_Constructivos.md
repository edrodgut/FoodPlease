# FoodPlease · Bloques constructivos del MVP

Capítulo 9 · Entrega 7 · 11 de diciembre de 2026. Base: commit `410bffb`. El primer incremento permite que un encargado cambie el precio de un producto y que un cliente vea el cambio en web y móvil. El segundo permite confirmar una compra y recuperar el mismo comprobante desde el canal del cliente y el panel del local.

## Catálogo y fichas preliminares

Los seis bloques son unidades de implementación y prueba dentro de los cinco contenedores ya definidos. Cada bloque agrupa las responsabilidades que conviene comprobar juntas. El estado de todos es **diseño propuesto para integración**. Las tres interfaces cuentan con pantallas de demostración. SP01 aporta evidencia aislada sobre Django, permisos de productos y persistencia del menú.

| Bloque y ubicación | Entrada → salida | Obligación, fallo y dependencias |
|---|---|---|
| **BC01 · Identidad y alcance**. API, componente seguridad | Credencial, operación y sesión → identidad y rol con alcance de cliente o local | Resuelve el local a partir de la cuenta. Una credencial inválida, una sesión cerrada o un rol incompatible impiden la operación privada. Depende de cuentas y asociaciones persistidas. Los bloques que consultan datos deben aplicar el alcance obtenido. |
| **BC02 · Gestión del menú**. Panel web y componentes de Django para gestión, validación y modelos | Acción del encargado, campos editables e identificador cuando procede → producto guardado, cambio de disponibilidad o error | Usa BC01 para filtrar por local antes de leer o escribir. El panel solo confirma una modificación después de que la API la guarde. Precio o categoría inválidos producen un error sin escritura. Si falla la persistencia, el panel conserva los datos editables. |
| **BC03 · Catálogo compartido**. Consulta de catálogo de Django y lectura desde web y móvil | Local y filtros → productos publicables con precio y categoría vigentes | Lee los modelos del menú compartidos con BC02. Un producto pausado deja de ofrecerse al recargar. Ambos canales deben distinguir un catálogo vacío de una consulta fallida. Puede probarse con datos precargados antes de integrar BC02. |
| **BC04 · Carrito y confirmación en la interfaz**. Web y aplicación móvil | Selección de BC03, cantidades, precio presentado y acción del cliente → solicitud de compra o corrección del carrito | Mantiene un carrito de un local y evita confirmar si está vacío. Envía la solicitud a BC05. Presenta el nuevo importe si cambia el precio antes de la aceptación. Ante un fallo de conexión previo al envío conserva el carrito. Muestra el número al recibir confirmación de escritura. |
| **BC05 · Aceptación y registro de la compra**. Django, confirmación y escritura del registro histórico | Cliente autenticado, productos, cantidades y precios vistos → pedido «Recibido» con número y total, solicitud de reconfirmación o rechazo | Usa BC01 y los modelos del menú. Comprueba un solo local, cantidades positivas, disponibilidad y precios. Fija el precio aceptado y guarda cabecera y líneas como una operación coherente. Si falla una línea, revierte la compra completa. |
| **BC06 · Consulta autorizada del comprobante**. Django, consulta y lectura del registro histórico, con vistas de cliente y panel | Identidad, operación de listado o número de pedido → pedidos autorizados o detalle histórico | Usa BC01 y el registro producido por BC05. Filtra por titular o local antes de devolver resultados, incluso con un número conocido. Lee cantidades y precios históricos. Una cuenta ajena no obtiene el detalle ni ve el pedido en su listado. |

BC02 y BC03 intercambian información mediante los modelos del catálogo. BC05 comprueba la oferta en esos modelos dentro de la aceptación. BC06 reutiliza el registro histórico escrito por BC05. Estas dependencias permiten probar cada regla y después recorrerla desde la interfaz.

## Invariante de precio de BC05

El punto decisivo es la aceptación del servidor. Si dos unidades pasan de $4.900 a $5.100 antes de ese instante, la primera solicitud termina sin pedido y BC04 pide al cliente aceptar $10.200. Si el servidor ya aceptó las dos unidades por $9.800, una edición durante la transacción afecta al catálogo para compras posteriores. BC05 registra $9.800 y BC06 devuelve ese importe incluso cuando el precio vigente ya es $5.100. La elección del mecanismo de concurrencia debe preservar esa regla.

## Matriz de trazabilidad y evidencia prevista

| Recorrido | C4 y bloques | Fuente de la decisión | Aceptación y evidencia por recoger |
|---|---|---|---|
| VS01 · Publicar y consultar (F1, CAP01–CAP03) | C3_API_Django, DIN01_Menu · BC01, BC02, BC03 | ADR01–ADR06. SP01 ensayó escritura, propiedad y lectura persistente. | CA01–CA03 / P01–P03. Identificar el producto y leer el precio editado desde otras sesiones. Intentar modificarlo como cliente y como encargado ajeno. Verificar que el valor se conserva tras los rechazos. |
| VS02 · Retirar y reactivar (F1, CAP02–CAP03) | C3_API_Django, circuito de DIN01 y precondición de DIN04 · BC01, BC02, BC03 | ADR02, ADR04–ADR06. SP01 cubre disponibilidad en el experimento. | CA03 / P03. Pausar, reactivar y eliminar el producto de prueba. Contrastar panel, ambos catálogos y menú del otro local. |
| VS03 · Preparar y confirmar (F2, CAP01, CAP03–CAP05) | C3_Pedidos, DIN02–DIN04 · BC01, BC03, BC04, BC05 | ADR02, ADR04–ADR06 y acuerdo de precio aceptado del capítulo 7. | CA04–CA06 / P04–P06, P10. Probar carrito vacío, mezcla de locales, pausa y edición antes y después de aceptar. Comparar el catálogo con el registro histórico. |
| VS04 · Recibir y recuperar (F3, CAP01, CAP05–CAP06) | C3_Pedidos, DIN05_Comprobante · BC01, BC05, BC06 | ADR04–ADR05 y alcance MVP01. | CA05, CA07–CA08 / P05, P07, P08. Comparar comprobantes desde dos sesiones autorizadas. Repetir con cuentas ajenas y recuperar el pedido después de reiniciar la API. |

## Orden de ensamblaje

1. **Identidad.** Preparar los locales A y B y sus cuentas. Integrar BC01 y verificar el cierre de sesión y la resolución del local en el servidor.
2. **Primer recorrido vertical.** Integrar la edición de un producto propio en BC02 con su lectura independiente en BC03. Cambiar $4.500 a $4.900 desde el panel de A. Recargar en web y móvil, comparar los precios y probar la denegación desde B. La preparación del lector con datos de prueba puede avanzar en paralelo.
3. **Cierre de INC01.** Completar pausa, reactivación y baja. Repetir P01–P03 y comprobar con P09 la publicación web y el acceso a la API desde la compilación híbrida.
4. **INC02.** Conectar BC04 a BC05 y usar BC06 para comprobar la compra desde dos cuentas independientes. Repetir el recorrido desde los dos canales, las pruebas negativas de INC02 y la regresión del catálogo.

## Riesgos y decisiones para los capítulos 10 y 11

| Responsable funcional | Pregunta pendiente | Comprobación prevista |
|---|---|---|
| BC01, BC02 y BC06 | ¿Cómo se representa la credencial en web y móvil y qué respuesta recibe quien solicita un recurso ajeno? | Casos de sesión válida, caducada o cerrada. Acceso ajeno por identificador y por listado. |
| BC02 y BC03 | ¿Qué campos se aceptan y cómo informa el panel un fallo de validación o de guardado? | Releer el producto después de una escritura rechazada y comparar con su estado previo. |
| BC04 y BC05 | ¿Qué respuesta dispara la reconfirmación y cómo se trata un reintento cuando se pierde la respuesta después del envío? | Separar el fallo previo al envío previsto en P10 del resultado incierto posterior. Definir la política de reintento en el contrato. |
| BC05 | ¿Cómo fija el motor elegido el precio frente a una edición concurrente y cómo garantiza una escritura completa? | Ensayar ambas intercalaciones de DIN02 y DIN03 e inducir un fallo entre cabecera y líneas. Comprobar el estado persistido. |
| BC06 | ¿Cómo se conserva el comprobante si un producto con pedidos previos cambia o se retira? | Acordar la política de baja de productos referenciados y volver a consultar ambos comprobantes con el precio histórico. |

**Transferencia.** El capítulo 10 debe precisar operaciones, permisos, esquemas de entrada y salida, errores y efectos persistentes. Empezará con BC01–BC03 y un ejemplo completo de edición y lectura. El capítulo 11 recibirá los contratos, ejemplos válidos e inválidos, datos ficticios, resultados esperados y pruebas de cada bloque para preparar los paquetes de implementación.

**Revisión.** Documento derivado del [C2](C2_Contenedores.md), las [fichas C3](C3_Componentes.md) y los [escenarios dinámicos](Vistas_Dinamicas.md). Se verificaron los enlaces relativos y la cobertura de los seis bloques y los cuatro recorridos. La revisión individual del autor y la ejecución de las pruebas integradas están pendientes.
