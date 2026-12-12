# FoodPlease · Contexto del MVP

**Capítulo 5 · Entrega 7 · Proyecto individual de Eduardo Rodríguez G.**
Modelo propuesto. Base publicada del capítulo 4 en GitHub, commit `3a82c4c`. Vista principal `C1_Contexto`.

![Contexto del MVP de FoodPlease](C1_Contexto.svg)

## Frontera y actores

**FoodPlease publica la oferta vigente de cada local, registra el pedido de un cliente a un único local y conserva un comprobante que el cliente titular y el local destinatario pueden volver a consultar.** El recorrido de la entrega termina cuando el local puede consultar el pedido recibido. Cobro, despacho físico y seguimiento del repartidor quedan fuera del alcance acordado en MVP01.

| Participante | Papel en la entrega | Fuente y representación |
|---|---|---|
| Cliente | Elige un producto, confirma el pedido y consulta su comprobante. Usa móvil o web con el mismo rol. | CAP01, CAP03–CAP06 y ADR02. Actor de C1_Contexto. |
| Encargado del local | Publica y retira su oferta y consulta los pedidos dirigidos a su local. | CAP01, CAP02, CAP06 y ADR03, ADR05. Actor de C1_Contexto. |
| Administrador de FoodPlease | Prepara cuentas, locales y categorías de demostración antes de la prueba. | EN01 y EX02. Figura en C1_Contexto_Ampliado como apoyo operativo. Si se incorpora un flujo de alta o administración como parte evaluada del MVP, revisar su inclusión en C1_Contexto. |
| Repartidor y proveedor de pagos | Corresponden al despacho y al cobro real. | EX01. Se conservan en el contexto ampliado para documentar la evolución. |

Los recorridos del MVP se pueden completar sin invocar servicios externos de negocio. El alojamiento Cloud es una condición de despliegue que se documenta en D1. El gateway, las dos interfaces de clientes, el panel y la persistencia se desarrollan en otras vistas del mismo workspace.

## Trazabilidad de los recorridos

| Incremento y recorrido | Flujo y capacidades | Interacción que justifica el C1 | Decisiones y alcance de evidencia |
|---|---|---|---|
| INC01 · VS01. Publicar y consultar | F1 · CAP01–CAP03 | El encargado actualiza el menú y el cliente consulta el producto publicado. | ADR01–ADR06. SP01 aporta evidencia parcial del catálogo y del aislamiento en un experimento. |
| INC01 · VS02. Retirar y reactivar | F1 · CAP02–CAP03 | El encargado controla qué ofrece su local. El cliente consulta la oferta vigente. | ADR02, ADR04–ADR06. Falta validación integrada en ambos canales. |
| INC02 · VS03. Preparar y confirmar | F2 · CAP01, CAP03–CAP05 | El cliente confirma un pedido y recibe su comprobante. | ADR02, ADR04–ADR06. Los criterios CA04–CA06 se verificarán durante la construcción. |
| INC02 · VS04. Recibir y volver a consultar | F3 · CAP01, CAP05–CAP06 | El encargado consulta el pedido recibido y el cliente vuelve a abrir su comprobante. | ADR04–ADR05. Permisos, titularidad y persistencia corresponden a CA05, CA07 y CA08. |

## Registro de revisión

Se promovió C1_Borrador a C1_Contexto y se trasladó la antigua vista de contexto general a C1_Contexto_Ampliado. Se reutilizaron las personas y el sistema existentes. El validador de Structurizr aceptó el DSL. En el JSON exportado se verificaron los tres elementos del C1 y las dos relaciones dirigidas hacia FoodPlease. El SVG se generó con Graphviz a partir de los identificadores, nombres, descripciones y relaciones de esa vista. Se inspeccionó la representación gráfica para comprobar la lectura de nombres, etiquetas y flechas.

Para reproducir la vista, ejecutar los pasos de validación y exportación Mermaid del [README](README_Arquitectura.md) y abrir el diagrama correspondiente a C1_Contexto. El DSL es la fuente del modelo. La revisión aquí registrada es técnica y documental. La revisión del autor sigue pendiente y, al tratarse de un trabajo individual, no se registra una revisión por pares realizada.

## Transferencia al capítulo 6

1. Asignar cada interacción a la aplicación móvil de clientes, la web de clientes, el panel de locales, la API Django compartida y el almacenamiento de datos.
2. Documentar qué canal puede confirmar un pedido y qué información puede consultar cada rol. Conservar la autorización en el servidor.
3. Revisar las interfaces y dependencias de VS01–VS04. Mantener identificadas como propuestas las decisiones pendientes sobre el framework híbrido, el mecanismo de sesión y el despliegue Cloud.

Fuentes de alcance y método: [ficha MVP01](https://chatgpt.com/library?file_id=libfile_ba3ae51ab1048191b97aa8f34ff3c75e&account_id=personal), [plan de incrementos](https://chatgpt.com/library?file_id=libfile_d7760ddd5e048191a3060c875ab95d9d&account_id=personal) y [guía C4 Model DecidArch, §§ 5.14–5.15](https://chatgpt.com/library?file_id=libfile_736195fee3508191890a473e1b8d17d7&account_id=personal).
