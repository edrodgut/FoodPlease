// FoodPlease | Capítulo 5 | Revisión del 11 de diciembre de 2026.
// Base: MVP01 v0.1, Plan de incrementos v0.1 y ADR01–ADR06.
// C2_Prototipo y C3_GestionMenu documentan la entrega 6.
// INC01 / VS01–VS02: menú compartido, CA01–CA03. SP01 es evidencia parcial del catálogo.
// INC02 / VS03–VS04: confirmación y recepción, CA04–CA08. Pruebas P04–P08 y P10 pendientes.
// D1 y las vistas del backend representan diseño propuesto; despliegue y pruebas pendientes.
// Decisión de modelado: las responsabilidades de pedidos se ejecutarán en la misma API Django.
// Un único workspace, identificadores jerárquicos, relaciones explícitas y claves de vista estables.

workspace "FoodPlease" "Interfaces independientes y arquitectura propuesta para publicar el menú, confirmar pedidos y consultar comprobantes" {
    !identifiers hierarchical
    !impliedRelationships false

    model {
        encargado = person "Encargado del local" "Responsable de la oferta y de los pedidos recibidos por su local."
        cliente = person "Cliente" "Persona que elige productos y realiza un pedido a un local."
        administrador = person "Administrador de FoodPlease" "Preparará cuentas, locales y categorías en Django Admin." {
            tags "Futuro"
        }
        repartidor = person "Repartidor" "Participará en la gestión de entregas de la solución completa; fuera del MVP." {
            tags "Futuro"
        }
        proveedorPago = softwareSystem "Proveedor de pagos" "Posible integración posterior al MVP para cobros reales." {
            tags "SistemaExterno,Futuro"
        }

        sistema = softwareSystem "FoodPlease" "Publica el menú vigente y registra pedidos de un solo local. Conserva el comprobante para el cliente y el local destinatario." {
            tags "SistemaEvaluado"

            panel = container "Panel web de locales" "Frontend independiente y adaptable. Presenta acceso de demostración, menú, filtros, editor y confirmaciones simuladas. npm run preview:locales; puerto local 5175." "React / Tailwind CSS / Vite" {
                tags "Frontend,Prototipo,Foco"

                accesoDemo = component "Acceso de demostración" "Selecciona un local ficticio y abre o cierra la vista del panel. No autentica ni verifica permisos reales." "LocalPanel.tsx / session y estado React" {
                    tags "Frontend,Prototipo"
                }
                gestionMenu = component "Gestión de productos del local" "Presenta productos del local de demostración y aplica búsqueda, filtros y selección de acciones. No contiene modelos Django ni accede a una base de datos." "LocalPanel.tsx / estado y composición React" {
                    tags "Frontend,Prototipo,Foco"
                }
                formularios = component "Editor de producto" "Presenta los campos de creación o edición; permite guardar de forma simulada o volver al menú." "LocalPanel.tsx / ProductEditor" {
                    tags "Frontend,Prototipo"
                }
                accionesDemo = component "Confirmaciones de demostración" "Muestra el resultado simulado de guardar, eliminar o cambiar disponibilidad. No persiste modificaciones." "demo-actions.ts y funciones de LocalPanel.tsx" {
                    tags "Prototipo"
                }
                catalogoDemo = component "Catálogo de demostración" "Datos ficticios incluidos en la compilación del panel. No es una base de datos ni se sincroniza con clientes." "src/data/catalog.ts" {
                    tags "Prototipo"
                }
            }

            clientesWeb = container "Web de clientes" "Frontend independiente con catálogo, restaurantes, productos, carrito, perfil y flujos de prueba. npm run preview:web; puerto local 5174." "React / Tailwind CSS / Vite" {
                tags "Frontend,Prototipo"
            }
            clientesMovil = container "Aplicación móvil de clientes" "Entrada independiente con presentación móvil y las mismas funciones principales previstas que la web. En entrega 6 es web. Para el MVP se prevé una compilación híbrida con framework por decidir. npm run preview:mobile; puerto local 5173." "React / Tailwind CSS / Vite; prototipo web móvil" {
                tags "Frontend,Prototipo"
            }

            api = container "API de FoodPlease" "Backend compartido propuesto. Reutilizará y actualizará el CRUD anterior; validará operaciones y permisos y ofrecerá catálogo y pedidos compartidos. No está conectado al prototipo publicado." "Django actualizado / Django REST framework" {
                tags "Backend,Futuro"

                catalogo = component "Consulta del catálogo" "Ofrecerá locales y productos disponibles a clientes web y móvil mediante respuestas JSON." "Endpoints de consulta / DRF" {
                    tags "Futuro"
                }
                gestionProductos = component "Gestión del menú por API" "Atenderá altas, consultas, cambios y bajas del local autenticado. Asignará el local propietario en el servidor." "Vistas de API / DRF" {
                    tags "Futuro"
                }
                validacion = component "Validación y serialización" "Validará entradas y campos editables, precio, disponibilidad y datos del producto antes de guardar." "Serializers / DRF" {
                    tags "Futuro"
                }
                seguridad = component "Autenticación y autorización" "Comprobará identidad y rol. Resolverá en el servidor el cliente autenticado o el local asignado al encargado para limitar cada operación. El mecanismo de sesión o token queda por acordar." "Django auth / permisos DRF" {
                    tags "Seguridad,Futuro"
                }
                modelos = component "Modelos del menú" "Reutilizará Local, Categoria y Producto y sus relaciones; adaptará descripción e imagen cuando corresponda." "ORM de Django / modelos del CRUD previo" {
                    tags "Privado,Futuro"
                }
                confirmarPedido = component "Confirmación del pedido" "Recibirá productos, cantidades y precios vistos. Verificará cliente, carrito no vacío, cantidades positivas, un solo local, disponibilidad y precios vigentes al confirmar. Si cambió un precio, devolverá el nuevo importe para reconfirmar. Si un producto está pausado, rechazará la compra. Solo devolverá el número tras guardar el pedido." "Servicio de aplicación Django / DRF" {
                    tags "Futuro"
                }
                consultarPedidos = component "Consulta de pedidos" "Permitirá al cliente reabrir su comprobante y al encargado listar y abrir pedidos recibidos por su local. Aplicará el mismo alcance de acceso al listado y a la consulta por identificador." "Consultas Django / DRF" {
                    tags "Futuro"
                }
                registroPedidos = component "Registro histórico de pedidos" "Guardará en una transacción el número, cliente, local, estado Recibido, total en CLP y líneas con producto, cantidad y precio unitario aceptado. La consulta reconstruirá el comprobante con los valores registrados en la compra." "Modelos Pedido y Línea de pedido / ORM Django" {
                    tags "Privado,Futuro"
                }
                administracion = component "Administración inicial" "Permitirá preparar cuentas, locales y categorías con permisos de administración." "Django Admin" {
                    tags "Privado,Futuro"
                }
            }
            baseDatos = container "Base de datos compartida" "Guardará catálogo, cuentas, pedidos y líneas con sus precios históricos. SQLite es antecedente del CRUD y del spike; el motor definitivo no se fija en este documento." "SQL; motor por definir" {
                tags "BaseDatos,Futuro"
            }
        }

        // C1: contexto. Las relaciones futuras no describen capacidades actuales.
        cliente -> sistema "Consulta el menú, confirma su pedido y accede a su comprobante"
        encargado -> sistema "Actualiza su menú y consulta los pedidos recibidos"
        administrador -> sistema "Preparará cuentas, locales y categorías" {
            tags "Futuro"
        }
        repartidor -> sistema "Gestionará entregas" {
            tags "Futuro"
        }
        sistema -> proveedorPago "Solicitará pagos reales" {
            tags "Futuro"
        }

        // C2 actual: tres frontends con entradas y compilaciones independientes.
        cliente -> sistema.clientesWeb "Usa la web de clientes" "Interfaz web"
        cliente -> sistema.clientesMovil "Usa la aplicación de clientes" "Interfaz móvil"
        encargado -> sistema.panel "Usa el panel de su local" "Interfaz web"

        // C2 propuesto: relaciones de aplicación. El gateway se anota en estas rutas.
        // La infraestructura que las interceptará se detalla en D1, no dentro de React.
        sistema.clientesWeb -> sistema.api "Consultará el menú, confirmará pedidos y leerá sus comprobantes vía API Gateway" "HTTPS / JSON" {
            tags "Futuro"
        }
        sistema.clientesMovil -> sistema.api "Consultará el menú, confirmará pedidos y leerá sus comprobantes vía API Gateway" "HTTPS / JSON" {
            tags "Futuro"
        }
        sistema.panel -> sistema.api "Gestionará el menú y consultará pedidos del local vía API Gateway" "HTTPS / JSON" {
            tags "Futuro"
        }
        administrador -> sistema.api "Preparará datos en /admin/ vía el punto de entrada" "HTTPS" {
            tags "Futuro"
        }
        sistema.api -> sistema.baseDatos "Leerá y guardará cuentas, catálogo, pedidos y líneas con precio histórico" "ORM de Django / SQL" {
            tags "Futuro"
        }

        // C3 del panel actual: responsabilidades lógicas de la interfaz de demostración.
        // Estos componentes no son servicios separados ni todos corresponden a un archivo distinto.
        encargado -> sistema.panel.accesoDemo "Selecciona un local de prueba y entra" "Interfaz web"
        sistema.panel.accesoDemo -> sistema.panel.gestionMenu "Abre la vista del menú" "Estado React"
        sistema.panel.gestionMenu -> sistema.panel.catalogoDemo "Lee productos ilustrativos del local elegido" "Importación / memoria"
        sistema.panel.gestionMenu -> sistema.panel.formularios "Abre creación o edición" "Props y callbacks"
        sistema.panel.gestionMenu -> sistema.panel.accionesDemo "Simula eliminar o cambiar disponibilidad" "Funciones locales"
        sistema.panel.formularios -> sistema.panel.accionesDemo "Muestra confirmación de guardado simulado" "Funciones locales"

        // C3 de la API futura: aquí se ubican las responsabilidades del antiguo CRUD.
        sistema.clientesWeb -> sistema.api.catalogo "Consultará locales y productos" "HTTPS / JSON vía gateway" {
            tags "Futuro"
        }
        sistema.clientesMovil -> sistema.api.catalogo "Consultará locales y productos" "HTTPS / JSON vía gateway" {
            tags "Futuro"
        }
        sistema.panel -> sistema.api.gestionProductos "Enviará operaciones del menú" "HTTPS / JSON vía gateway" {
            tags "Futuro"
        }
        administrador -> sistema.api.administracion "Configurará el sistema" "HTTPS vía punto de entrada" {
            tags "Futuro"
        }
        sistema.api.gestionProductos -> sistema.api.seguridad "Comprobará permisos por rol y local" "Llamadas internas" {
            tags "Futuro"
        }
        sistema.api.gestionProductos -> sistema.api.validacion "Validará datos editables" "Serializers" {
            tags "Futuro"
        }
        sistema.api.gestionProductos -> sistema.api.modelos "Consultará o modificará el menú autorizado" "ORM de Django" {
            tags "Futuro"
        }
        sistema.api.catalogo -> sistema.api.modelos "Consultará únicamente el catálogo publicable" "ORM de Django" {
            tags "Futuro"
        }
        sistema.api.validacion -> sistema.api.modelos "Aplicará reglas y relaciones del modelo" "Validación" {
            tags "Futuro"
        }
        sistema.api.seguridad -> sistema.api.modelos "Comprobará local y propiedad de los productos" "ORM de Django" {
            tags "Futuro"
        }
        sistema.api.administracion -> sistema.api.seguridad "Exigirá permisos de administración" "Django auth" {
            tags "Futuro"
        }
        sistema.api.administracion -> sistema.api.modelos "Preparará registros del sistema" "ORM de Django" {
            tags "Futuro"
        }
        sistema.api.modelos -> sistema.baseDatos "Persistirá los registros" "ORM de Django / SQL" {
            tags "Futuro"
        }

        // INC02: VS03 confirma; VS04 recupera el pedido dentro del alcance autorizado.
        sistema.clientesWeb -> sistema.api.confirmarPedido "Enviará el carrito y recibirá el número o el motivo de rechazo" "HTTPS / JSON vía gateway" {
            tags "Futuro"
        }
        sistema.clientesWeb -> sistema.api.consultarPedidos "Solicitará el comprobante propio" "HTTPS / JSON vía gateway" {
            tags "Futuro"
        }
        sistema.clientesMovil -> sistema.api.confirmarPedido "Enviará el carrito y recibirá el número o el motivo de rechazo" "HTTPS / JSON vía gateway" {
            tags "Futuro"
        }
        sistema.clientesMovil -> sistema.api.consultarPedidos "Solicitará el comprobante propio" "HTTPS / JSON vía gateway" {
            tags "Futuro"
        }
        sistema.panel -> sistema.api.consultarPedidos "Listará y abrirá los pedidos recibidos por su local" "HTTPS / JSON vía gateway" {
            tags "Futuro"
        }
        sistema.api.confirmarPedido -> sistema.api.seguridad "Exigirá un cliente autenticado" "Llamada interna" {
            tags "Futuro"
        }
        sistema.api.confirmarPedido -> sistema.api.modelos "Comprobará local, disponibilidad y precio vigente al escribir" "Llamada interna" {
            tags "Futuro"
        }
        sistema.api.confirmarPedido -> sistema.api.registroPedidos "Calculará el total en servidor y registrará la compra aceptada" "Llamada interna" {
            tags "Futuro"
        }
        sistema.api.consultarPedidos -> sistema.api.seguridad "Obtendrá el cliente o el local autorizado a partir de la sesión o credencial" "Llamada interna" {
            tags "Futuro"
        }
        sistema.api.consultarPedidos -> sistema.api.registroPedidos "Consultará por cliente titular o local destinatario y devolverá los importes guardados" "Llamada interna" {
            tags "Futuro"
        }
        sistema.api.registroPedidos -> sistema.baseDatos "Guardará pedido y líneas juntos y leerá el detalle histórico" "ORM de Django / SQL" {
            tags "Futuro"
        }

        // D1 conceptual: no afirma que existan hosts, dominios ni infraestructura contratada.
        propuesta = deploymentEnvironment "Integracion propuesta" {
            navegadorWeb = deploymentNode "Navegador de clientes web" "Ejecución de la interfaz de escritorio; alojamiento estático independiente por definir." "Navegador web" {
                instancia = containerInstance sistema.clientesWeb
            }
            navegadorMovil = deploymentNode "Dispositivo móvil del cliente" "Ejecutará la compilación híbrida prevista. Framework y plataforma de prueba por documentar." "Entorno híbrido por definir" {
                instancia = containerInstance sistema.clientesMovil
            }
            navegadorLocales = deploymentNode "Navegador de locales" "Ejecución del panel web independiente; alojamiento estático por definir." "Navegador web" {
                instancia = containerInstance sistema.panel
            }
            entradaBackend = deploymentNode "Punto de entrada propuesto" "Infraestructura común para las solicitudes de las tres interfaces. Proveedor y configuración por definir." "Infraestructura HTTP por definir" {
                tags "Futuro"
                apiGateway = infrastructureNode "API Gateway" "Recibirá solicitudes de clientes y locales y las dirigirá a la API. No contiene interfaces ni reglas del menú." "Gateway HTTP; tecnología por definir" {
                    tags "Gateway,Futuro"
                }
            }
            servidorApi = deploymentNode "Servidor de API propuesto" "Ejecución del backend Django de la integración futura." "Runtime Python por definir" {
                tags "Futuro"
                instancia = containerInstance sistema.api
            }
            persistencia = deploymentNode "Persistencia propuesta" "Almacenamiento de catálogo, cuentas, pedidos y líneas; configuración por definir." "SQL por definir" {
                tags "Futuro"
                instancia = containerInstance sistema.baseDatos
            }

            // D1 excluye las relaciones directas replicadas entre frontends y API
            // para mostrar el gateway intermedio en este entorno.
            navegadorWeb.instancia -> entradaBackend.apiGateway "Consultará catálogo y pedidos propios, y confirmará compras" "HTTPS / JSON" {
                tags "Futuro"
            }
            navegadorMovil.instancia -> entradaBackend.apiGateway "Consultará catálogo y pedidos propios, y confirmará compras" "HTTPS / JSON" {
                tags "Futuro"
            }
            navegadorLocales.instancia -> entradaBackend.apiGateway "Gestionará el menú y consultará pedidos del local" "HTTPS / JSON" {
                tags "Futuro"
            }
            entradaBackend.apiGateway -> servidorApi.instancia "Enrutará hacia Django" "HTTP interno; transporte por definir" {
                tags "Futuro"
            }
        }
    }

    views {
        systemContext sistema "C1_Contexto" "Alcance propuesto para la entrega 7. Cliente y encargado interactúan con FoodPlease en VS01–VS04. Las cuentas de demostración se preparan previamente." {
            title "C1 - Contexto del MVP de menú y pedidos"
            include sistema cliente encargado
            autoLayout tb
        }
        systemContext sistema "C1_Contexto_Ampliado" "Contexto de la solución objetivo. Pagos externos y repartidores corresponden a una ampliación posterior al MVP." {
            title "C1 - Contexto ampliado de FoodPlease"
            include *
            autoLayout tb
        }
        container sistema "C2_Prototipo" "Estado actual: tres frontends de demostración sin API, gateway ni base de datos compartida conectados." {
            title "C2 - Prototipo navegable actual"
            include cliente encargado sistema.panel sistema.clientesWeb sistema.clientesMovil
            autoLayout tb
        }
        container sistema "C2_Contenedores" "Arquitectura objetivo: frontends paralelos consumen Django. El API Gateway se anota en las relaciones y se muestra como infraestructura en D1." {
            title "C2 - Aplicaciones y datos de la integración propuesta"
            include cliente encargado administrador sistema.panel sistema.clientesWeb sistema.clientesMovil sistema.api sistema.baseDatos
            autoLayout tb
            default
        }
        component sistema.panel "C3_GestionMenu" "Responsabilidades de la interfaz React actual. No se muestran modelos Django ni acceso a persistencia dentro del panel." {
            title "C3 - Panel web de locales del prototipo"
            include encargado sistema.panel.accesoDemo sistema.panel.gestionMenu sistema.panel.formularios sistema.panel.accionesDemo sistema.panel.catalogoDemo
            autoLayout tb
        }
        component sistema.api "C3_API_Django" "Diseño futuro del backend: catálogo, gestión del menú, validación, permisos y modelos del CRUD reutilizado." {
            title "C3 - API Django propuesta: catálogo y menú"
            include administrador sistema.panel sistema.clientesWeb sistema.clientesMovil sistema.api.catalogo sistema.api.gestionProductos sistema.api.validacion sistema.api.seguridad sistema.api.modelos sistema.api.administracion sistema.baseDatos
            autoLayout tb
        }
        component sistema.api "C3_Pedidos" "INC02: confirmación y consulta del pedido. CA05–CA08. Responsabilidades propuestas dentro del backend compartido." {
            title "C3 - Confirmación y consulta de pedidos"
            include sistema.clientesWeb sistema.clientesMovil sistema.panel sistema.api.confirmarPedido sistema.api.consultarPedidos sistema.api.seguridad sistema.api.modelos sistema.api.registroPedidos sistema.baseDatos
            autoLayout tb
        }
        deployment sistema "Integracion propuesta" "D1_API_Gateway" "Esquema conceptual de integración: tres interfaces independientes solicitan datos a un gateway común que enruta a Django. No es infraestructura implementada." {
            title "D1 - API Gateway común fuera de los frontends"
            include *
            exclude "propuesta.navegadorWeb.instancia -> propuesta.servidorApi.instancia"
            exclude "propuesta.navegadorMovil.instancia -> propuesta.servidorApi.instancia"
            exclude "propuesta.navegadorLocales.instancia -> propuesta.servidorApi.instancia"
            autoLayout tb
        }

        styles {
            element "Person" {
                shape Person
                background #56718A
                color #FFFFFF
            }
            element "Software System" {
                shape RoundedBox
                background #0C527A
                color #FFFFFF
            }
            element "SistemaEvaluado" {
                background #173B5D
                color #FFFFFF
            }
            element "Container" {
                shape RoundedBox
                background #E3ECF5
                color #173B5D
            }
            element "Component" {
                shape RoundedBox
                background #E3ECF5
                color #173B5D
            }
            element "Frontend" {
                shape WebBrowser
                background #CDE5F7
                color #153E5B
            }
            element "Gateway" {
                shape RoundedBox
                background #2B6289
                color #FFFFFF
            }
            element "BaseDatos" {
                shape Cylinder
                background #E5EAF0
                color #243F56
            }
            element "Foco" {
                stroke #0C527A
                strokeWidth 3
            }
            element "Futuro" {
                background #F2F3F5
                color #5F6B76
                stroke #8B96A1
                border dashed
            }
            relationship "Relationship" {
                color #52697E
                thickness 2
            }
            relationship "Futuro" {
                color #8B96A1
                style dashed
            }
        }
    }
}
