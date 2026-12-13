# FoodPlease · Arquitectura como código

**Capítulo 11 · Entrega 7 · 11 de diciembre de 2026.** El archivo FoodPlease.dsl contiene un workspace Structurizr con ocho vistas estructurales y cinco dinámicas. Para incorporarlo al proyecto se propone la carpeta docs/arquitectura/ junto con este README. La actualización parte del DSL previamente validado para las tres interfaces de la entrega 6.

## Lectura del modelo

| Para revisar | Abrir | Alcance |
|---|---|---|
| Quién obtiene valor | C1_Contexto | Cliente, encargado y FoodPlease. [Diagrama](C1_Contexto.svg) y [ficha de contexto y trazabilidad](C1_Contexto.md). |
| Cómo se amplía el contexto | C1_Contexto_Ampliado | Incluye preparación administrativa, pagos y reparto. Los dos últimos pertenecen a una evolución posterior al MVP. |
| Qué se puede ejecutar en la entrega 6 | C2_Prototipo y C3_GestionMenu | Tres interfaces de demostración y estructura del panel React. |
| Qué se propone integrar | C2_Contenedores y D1_API_Gateway | [Diagrama C2](C2_Contenedores.svg) y [catálogo, contratos y trazabilidad](C2_Contenedores.md). D1 ubica el gateway en la entrada común. El dispositivo móvil representa la ejecución híbrida prevista. |
| Quién publica la oferta | C3_API_Django | Gestión del menú, propiedad del local y consulta del catálogo publicable. [Componentes, interfaces y pruebas previstas](C3_Componentes.md). |
| Quién confirma y recibe el pedido | C3_Pedidos | Validación de la compra, escritura transaccional del detalle histórico y lectura limitada por titular o local. |

Los escenarios DIN01–DIN05 y sus pruebas previstas se describen en [Vistas dinámicas](Vistas_Dinamicas.md).

El [catálogo de bloques constructivos](Bloques_Constructivos.md) relaciona las responsabilidades de implementación con los cuatro recorridos y sus pruebas.

[Contratos del MVP, ejemplos y pruebas previstas](Contratos_MVP.md).

[Especificación ejecutable y paquetes de VS01](paquetes/VS01/README.md).

## Trazabilidad hacia el MVP

| Recorrido | Decisiones y criterios | Responsabilidad propuesta |
|---|---|---|
| VS01–VS02, menú compartido | CAP01–CAP03, CA01–CA03, ADR01–ADR06 | El encargado opera desde su panel. La API determina el local y la oferta disponible para las dos interfaces de clientes. SP01 aporta evidencia experimental sobre persistencia y aislamiento del catálogo. |
| VS03, confirmación | CAP03–CAP05, CA04–CA06 | El carrito se prepara en la interfaz. Django comprueba disponibilidad, un solo local, cantidades y precios vigentes. Un precio nuevo requiere reconfirmación. El servidor calcula el total y devuelve el número una vez guardada la compra. |
| VS04, recepción y consulta | CAP01, CAP05–CAP06, CA05, CA07–CA08, ADR04–ADR05 | El registro histórico guarda el precio aceptado de cada línea. El cliente accede a sus compras y el encargado a las de su local, tanto en el listado como en el detalle. |
| Despliegue previsto | NFR03–NFR04, EN03–EN04 | Web, aplicación híbrida y panel utilizan la entrada común. El proveedor, motor SQL, mecanismo de autenticación y framework híbrido requieren decisión posterior. |

El ejemplo de aceptación de CA05 utiliza dos unidades a $4.900. Después de cambiar el precio del catálogo, ambas partes deben seguir leyendo $9.800 en el pedido. La ejecución de esa prueba corresponde a INC02.

## Reproducir la validación

Desde la carpeta que contiene FoodPlease.dsl, usar Java 21 y el ejecutable WAR de Structurizr 2026.09.19. En PowerShell, ajustar la ruta del archivo WAR a su ubicación en el equipo.

~~~powershell
$structurizrWar = 'C:\Herramientas\Structurizr\structurizr.war'
java -jar $structurizrWar validate -workspace .\FoodPlease.dsl
java -jar $structurizrWar export -workspace .\FoodPlease.dsl -format mermaid -output .\diagramas
~~~

**Comprobaciones realizadas.** El validador aceptó el archivo. La exportación del capítulo 7 generó ocho vistas estructurales. En los diagramas exportados se comprobaron las tres rutas al gateway, la conexión de este con Django, la de Django con la base, el acceso de las dos interfaces de clientes a la confirmación y el acceso de las tres interfaces a la consulta. Se verificó también el límite del prototipo y del contexto del MVP. La revisión visual por el autor y las pruebas sobre la aplicación desplegada quedan pendientes.

## Preguntas para los capítulos siguientes

- **C1.** Las cuentas se preparan antes de la demostración. El administrador figura como apoyo en el contexto ampliado. Revisar si el alcance incorpora un flujo de provisión de cuentas.
- **C2 y despliegue.** ¿Cómo se materializarán la ejecución híbrida y la entrada HTTPS del proveedor elegido?
- **C3 y contratos.** ¿Cómo se comunican el cambio de precio y la indisponibilidad al carrito? El precio se fija al aceptar la confirmación. ¿Qué mecanismo SQL garantizará ese punto de aceptación frente a una edición concurrente?
- **Vistas dinámicas.** ¿Qué secuencia mostrará primero el rechazo por cambio de precio y después el pedido válido que cliente y encargado pueden consultar?

La ficha MVP01 y el plan de incrementos son la referencia funcional. El contraste con la propuesta efectiva de semana 10 sigue pendiente. [Ficha del MVP](https://chatgpt.com/library?file_id=libfile_ba3ae51ab1048191b97aa8f34ff3c75e&account_id=personal) · [Plan de incrementos](https://chatgpt.com/library?file_id=libfile_d7760ddd5e048191a3060c875ab95d9d&account_id=personal)
