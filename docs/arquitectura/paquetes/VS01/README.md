# FoodPlease · Paquete de implementación de VS01

Capítulo 11 · Entrega 7 · Base contractual `3ac2c19`. Estado: preparado para revisión individual. El objetivo verificable es que el encargado del local A edite un producto propio y que dos interfaces independientes lean el precio guardado. En esta etapa se ejecuta el verificador documental; las pruebas del MVP integrado se realizarán sobre la aplicación.

## Qué utilizar

- [Manifiesto](manifiesto.json): revisión de origen, bloques, claves C4, ADR, criterios de aceptación, protocolos y huellas SHA-256 de fuentes y datos.
- [Datos ficticios](datos.json): A, B, sus encargados, un cliente y dos productos. La cuenta anónima representa una petición sin sesión. El producto 41 empieza a $4.500 en A y el 42 a $6.200 en B.
- [Escenarios ejecutables](escenarios.json): cada fila especifica actor, petición, condición previa, canal cuando procede, respuesta y valores esperados. Se ejecutan en el orden de los identificadores y comparten el estado del catálogo.
- [Verificador](verificar.py): valida integridad, casos y esquemas. También compara resultados que un ejecutor de pruebas obtenga de la aplicación.
- [Contrato v0.1](../../Contratos_MVP.md) y [esquemas](../../contratos/esquemas.json): fuente de rutas, estados y campos. Los casos complementan la ficha de MVP y el plan de incrementos.

## Secuencia de paquetes y responsabilidades

| Paquete | Entrada y salida | Desarrollo y comprobación |
|---|---|---|
| BC01 · Identidad | Credencial de prueba → rol y local obtenido por el servidor. | Preparar las cuentas y verificar V01–V03 y V16–V17, incluidos el rechazo anónimo y el cierre. EN01 permite iniciar aquí. Cerrar la sesión de A al final del recorrido integrado. |
| BC02 · Gestión del menú | Identidad de A y PATCH del precio → producto guardado o error sin escritura. | V05–V12. El producto se busca dentro del local resuelto por BC01. Usar el panel para la edición normal y llamadas directas a la API para los casos de rechazo. La lectura V12 comprueba en una sesión nueva el efecto persistente. |
| BC03 · Lectura del catálogo | Consulta por local y categoría → lista de productos disponibles con el precio vigente. | V04 y V13–V15. Puede desarrollarse con los datos iniciales mientras se integra BC02. Para aceptar el recorrido, ejecutar ambas pantallas contra la misma API y comprobar el producto de B como control. |

La evidencia del experimento SP01 respalda la factibilidad de filtrar por local y conservar una edición. Los nombres de campos y las rutas de SP01 deben adaptarse al contrato v1. La regla del precio ya aceptado pertenece a INC02 y permanece descrita en el capítulo 10.

## Cómo ejecutar la especificación

Desde este directorio, con Python 3 y la biblioteca jsonschema instalada:

~~~powershell
python verificar.py
python verificar.py --observaciones observaciones.json
~~~

El primer comando funciona con los archivos del paquete. El segundo requiere un archivo UTF-8 creado a partir de una ejecución real. Debe contener una lista ordenada con las 17 observaciones. Ejemplo de forma para el registro V05:

~~~json
{"id":"V05","status":200,"cuerpo":{"id":41,"local_id":1,"categoria_id":3,"nombre":"Hamburguesa","precio":4900,"disponible":true}}
~~~

En respuestas sin contenido se registra cuerpo nulo. Para los casos con canal, indicar web o movil tal como figura en el escenario. El comparador exige que coincidan ID, orden, estado, canal y resultado. Para errores valida esquema y código y permite variar la redacción del mensaje.

**Protocolo de ejecución posterior.** Preparar una base aislada con los datos ficticios y sesiones separadas. Ejecutar V01–V17, capturar las respuestas y registrar revisión, fecha, entorno y plataforma. Para V11 inducir el fallo antes del commit con un mecanismo controlado de prueba, restablecer el almacenamiento y efectuar la nueva lectura. Guardar junto al registro las capturas del panel, de web y del móvil que identifiquen producto y precio. El valor canal escrito en JSON por sí solo no acredita que se haya utilizado el dispositivo. Las credenciales se preparan durante la prueba y no se incluyen en las observaciones.

## Instrucciones de trabajo con IAG

**Generación por bloques.** «Para BC02, utiliza la ficha, el DSL y el contrato v1 del manifiesto. Propón el cambio mínimo para que el encargado edite el precio de un producto de su local. Reutiliza el filtrado de propiedad comprobado en SP01 y señala cómo adaptar sus campos. Entrega el cambio y las pruebas correspondientes a V05–V12. Explicita cualquier contradicción con el contrato y conserva los criterios esperados». Para BC01 y BC03 sustituir bloque y casos por los de la tabla.

**Agente supervisado.** «Trabaja en una rama local y una base de prueba. Lee las fuentes del manifiesto y empieza por BC01. Integra BC02 y BC03 en ese orden para el recorrido completo. Usa las cuentas ficticias, ejecuta el verificador y registra por separado ejemplos sintéticos y observaciones reales. Devuelve diff, comandos, resultados y fallos pendientes. Si aparece una decisión de identidad o permisos sin resolver, preséntala al responsable antes de implementarla».

**Política de acceso para la implementación.** Lectura del contrato, arquitectura y código pertinente. Escritura limitada al bloque asignado, sus pruebas y evidencia ficticia. La cuenta del cliente consulta catálogo. A solo escribe sus productos y B solo los propios. El autor mantiene la decisión sobre credenciales, cambios contractuales y publicación. Las pruebas de fallo actúan únicamente sobre el entorno aislado.

## Informe y decisión de transferencia

- Integridad y estructura: seis huellas coincidentes, tres bloques cubiertos y 17 escenarios coherentes con los esquemas utilizados.
- Autoprueba con observaciones sintéticas: el juego completo se aceptó; retirar un caso produjo rechazo y sustituir el precio móvil por $4.500 produjo rechazo.
- Revisión cruzada documental: se contrastaron las entradas PATCH y las salidas con el contrato v1 y los casos de catálogo con el precio inicial y el esperado. La revisión humana del autor sigue pendiente.
- Evidencia funcional: pendiente de obtener sobre panel, API, base persistente y aplicación híbrida. El ejecutor deberá generar sus propias observaciones independientemente de los valores esperados.
- Decisión: paquete preparado para el capítulo 12. Antes de integrar BC01, resolver cómo se acreditan y revocan las sesiones de navegador y móvil. Antes de ejecutar V11, seleccionar el mecanismo de fallo controlado. Revisar el rango de precio y los nombres de campos propuestos antes de estabilizar la API. Se puede preparar el entorno y trabajar en las lecturas del catálogo mientras se resuelve la credencial.
