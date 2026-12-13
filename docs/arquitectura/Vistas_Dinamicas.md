# FoodPlease · Vistas dinámicas del MVP

Capítulo 8 · 11 de diciembre de 2026. Base de diseño: commit `1b8bb36`. Cada vista presenta una secuencia numerada del [workspace Structurizr](FoodPlease.dsl). Los números ordenan interacciones dentro del escenario. Los nombres de mensajes expresan operaciones conceptuales. Las rutas y los códigos HTTP se especificarán al diseñar los contratos.

## Escenarios y mensajes

| Vista | Pasos y respuesta que debe observar el usuario | Riesgo o decisión |
|---|---|---|
| DIN01_Menu | 1–5: el encargado A cambia un precio y Django comprueba rol, pertenencia y campos antes de escribir. 6–9: web y móvil recargan el catálogo por separado. Ambos reciben el mismo precio. | ADR02, ADR04–ADR06. La lectura desde los dos canales detecta datos de muestra o desactualizados tras una escritura real. SP01 aporta evidencia previa y parcial sobre el catálogo. |
| DIN02_Reconfirmar | 1–3: el cliente envía dos unidades vistas a $4.900. La oferta vigente es $5.100. Recibe el nuevo total de $10.200 y ese intento termina sin número ni escritura. 4–7: acepta de nuevo, el servidor revalida y fija el valor, registra las líneas y devuelve el número tras la escritura. | El precio que aparece inicialmente en pantalla puede haber caducado. El nuevo importe requiere una acción expresa. |
| DIN03_PrecioFijado | 1–3: Django acepta dos unidades a $4.900 y fija su valor. 4–6: mientras se registra la compra, el local solicita editar el precio. 7–10: se conserva el pedido por $9.800 y el catálogo pasa a $5.100. | La vista ilustra un orden posible de finalización. Incluso si la escritura del nuevo precio termina antes que la del pedido, el total aceptado sigue siendo $9.800. La estrategia concreta de concurrencia depende del motor SQL. |
| DIN04_Indisponible | 1–3: el cliente confirma con un producto que el local ya pausó. El servidor comprueba la oferta, rechaza la compra y devuelve el producto afectado para que el cliente corrija el carrito. | Un producto pausado exige corregir la selección. El intento deja intacto el listado de pedidos. |
| DIN05_Comprobante | 1–4: el titular recupera sus líneas históricas. 5–8: el encargado de A obtiene el mismo comprobante. 9–12: el encargado de B pide ese número y la consulta restringida a B no devuelve el detalle. | ADR04–ADR05. La API deduce el alcance de la cuenta y lo aplica también al consultar por número. La misma regla protege el listado. |

**Punto de aceptación.** Ocurre en Django cuando valida la oferta y fija atómicamente los precios de las líneas para esa compra. La pulsación del botón inicia la solicitud. El número de pedido se comunica al completarse la transacción. La comprobación de CA06 requiere distinguir esos tres instantes.

## Trazabilidad y evidencia por recoger

| Vista | Recorrido y criterio | Protocolo previsto | Evidencia a conservar |
|---|---|---|---|
| DIN01 | VS01; CA01–CA03. VS02 reutiliza el circuito de edición y lectura para pausa o reactivación. | P01–P03: operar con dos locales y leer en ambos canales tras cada actualización. | ID del producto, usuario de cada operación, respuesta del servidor y lectura final por canal. |
| DIN02 | VS03; CA05–CA06 | P05–P06: cambiar el precio antes de aceptar. Comparar pedidos tras la primera solicitud y tras la reconfirmación. | Respuesta con el nuevo total, ausencia de alta en el primer intento y un pedido tras el segundo. |
| DIN03 | VS03–VS04; CA05–CA06 | Extensión de P05/P06: intercalar la edición después de fijar el precio y antes de finalizar la compra. | Orden observado de aceptación, edición y registro; comprobante de $9.800 y nueva lectura de catálogo a $5.100 por unidad. |
| DIN04 | VS02–VS03; CA03, CA06 | P06: pausar después de agregar al carrito y antes de confirmar. | Rechazo y comparación del listado del local antes y después del intento. |
| DIN05 | VS04; CA05, CA07–CA08 | P05, P07 y P08: comparar sesiones, repetir con otro cliente y local, y volver a leer tras reiniciar la API. | Número, total, respuestas de acceso y comparación de lecturas tras el reinicio. |

**Estado RUN–E.** Todos los protocolos de esta matriz están pendientes de ejecución sobre el MVP. Se asignará un identificador RUN a cada ejecución y una referencia E a su evidencia real. El reinicio de P08 y la prueba adicional con otro cliente amplían el escenario dibujado en DIN05. La comprobación estructural del DSL acredita que las vistas se pueden interpretar.

## Reproducción y revisión

Abrir una de las cinco claves DIN en Structurizr o ejecutar los comandos de exportación Mermaid del README. El modelo conserva C1, C2, C3 y D1. La revisión del autor y las pruebas de negocio siguen pendientes. En este trabajo individual no se registra una revisión por pares realizada.

## Transferencia al capítulo 9

Definir los bloques de autorización por rol y propiedad, gestión y consulta del catálogo, confirmación transaccional, registro histórico y consulta autorizada de pedidos. Para cada bloque, asignar entradas, salidas, reglas y dependencias a partir de los mensajes anteriores. Al especificar contratos, precisar la representación del precio modificado, la indisponibilidad y la consulta denegada. Al elegir persistencia, verificar cómo se garantiza la fijación atómica frente a una edición concurrente.
