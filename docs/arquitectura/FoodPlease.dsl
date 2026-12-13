// FoodPlease | Capítulo 8 | Revisión del 11 de diciembre de 2026.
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

            panel = container "Panel web de locales" "Panel adaptable. En la entrega 6 simula la gestión del menú. En el MVP permitirá mantener la oferta y abrir los pedidos recibidos por el local." "React / Tailwind CSS / Vite" {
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

            clientesWeb = container "Web de clientes" "Canal web del cliente. En la entrega 6 ofrece navegación de prueba. En el MVP permitirá elegir productos, preparar el carrito, confirmar y consultar compras propias." "React / Tailwind CSS / Vite" {
                tags "Frontend,Prototipo"
            }
            clientesMovil = container "Aplicación móvil de clientes" "Canal móvil con el mismo catálogo y flujo de compra que la web. El prototipo funciona en navegador. El MVP prevé empaquetado híbrido." "React / Tailwind CSS; framework híbrido por decidir" {
                tags "Frontend,Prototipo"
            }

            api = container "API de FoodPlease" "Backend propuesto. Autorizará por cliente o local, validará oferta y precios vigentes, calculará el total y registrará el pedido y sus líneas en una transacción." "Django actualizado / Django REST framework" {
                tags "Backend,Futuro"

                catalogo = component "Consulta del catálogo" "Ofrecerá locales y productos disponibles a clientes web y móvil mediante respuestas JSON." "Endpoints de consulta / DRF" {
                    tags "Futuro"
                }
                gestionProductos = component "Gestión del menú por API" "Creará productos para el local asociado al encargado. Limitará consulta, edición, pausa, reactivación y baja al conjunto de productos de ese local." "Vistas de API / DRF" {
                    tags "Futuro"
                }
                validacion = component "Validación y serialización" "Validará precio, categoría, disponibilidad y campos editables del producto. La identidad del propietario procede del servidor." "Serializers / DRF" {
                    tags "Futuro"
                }
                seguridad = component "Autenticación y autorización" "Comprobará identidad y rol. Resolverá en el servidor el cliente autenticado o el local asignado al encargado para limitar cada operación. El mecanismo de sesión o token queda por acordar." "Django auth / permisos DRF" {
                    tags "Seguridad,Futuro"
                }
                modelos = component "Modelos del menú" "Reutilizará Local, Categoria y Producto y sus relaciones; adaptará descripción e imagen cuando corresponda." "ORM de Django / modelos del CRUD previo" {
                    tags "Privado,Futuro"
                }
                confirmarPedido = component "Confirmación del pedido" "Coordinará la confirmación. Verificará cliente, carrito de un local, cantidades positivas y oferta vigente. Calculará el total en CLP. Un cambio previo a la aceptación exige reconfirmación. Al aceptar, fijará los precios de las líneas. Una edición concurrente posterior conservará el importe del pedido en curso. Un producto pausado antes de aceptar impide la compra. Entregará el número tras completar la transacción." "Servicio de aplicación Django / DRF" {
                    tags "Futuro"
                }
                consultarPedidos = component "Consulta de pedidos" "Resolverá el titular o local autorizado antes de consultar. Aplicará ese filtro al listado y al detalle por número. Entregará el comprobante con los precios históricos." "Consultas Django / DRF" {
                    tags "Futuro"
                }
                registroPedidos = component "Registro histórico de pedidos" "Escribirá cabecera y líneas en la transacción coordinada por Confirmación. Conservará número, titular, local, estado Recibido, cantidades, precios aceptados y total. Leerá los valores históricos al recuperar el comprobante." "Modelos Pedido y Línea de pedido / ORM Django" {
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
        sistema.api.gestionProductos -> sistema.api.modelos "Filtrará por el local autorizado antes de leer o escribir" "ORM de Django" {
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
        sistema.api.confirmarPedido -> sistema.api.modelos "Leerá la oferta vigente para validar y calcular el total" "Llamada interna" {
            tags "Futuro"
        }
        sistema.api.confirmarPedido -> sistema.api.registroPedidos "Entregará las líneas valoradas y el total para una escritura conjunta" "Llamada interna" {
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
        container sistema "C2_Contenedores" "MVP propuesto, VS01–VS04. Las tres aplicaciones acceden a la API común; Django controla la autorización y la escritura de pedidos. D1 detalla la entrada HTTPS." {
            title "C2 - Aplicaciones y datos de la integración propuesta"
            include cliente encargado sistema.panel sistema.clientesWeb sistema.clientesMovil sistema.api sistema.baseDatos
            autoLayout tb
            default
        }
        component sistema.panel "C3_GestionMenu" "Responsabilidades de la interfaz React actual. No se muestran modelos Django ni acceso a persistencia dentro del panel." {
            title "C3 - Panel web de locales del prototipo"
            include encargado sistema.panel.accesoDemo sistema.panel.gestionMenu sistema.panel.formularios sistema.panel.accionesDemo sistema.panel.catalogoDemo
            autoLayout tb
        }
        component sistema.api "C3_API_Django" "INC01, VS01–VS02. Propiedad del producto, escritura del menú y lectura del catálogo disponible." {
            title "C3 - API Django propuesta: catálogo y menú"
            include sistema.panel sistema.clientesWeb sistema.clientesMovil sistema.api.catalogo sistema.api.gestionProductos sistema.api.validacion sistema.api.seguridad sistema.api.modelos sistema.baseDatos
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

        dynamic sistema.api "DIN01_Menu" "Publicar el precio y consultar el menú" {
            title "Publicar el precio y consultar el menú"
            sistema.panel -> sistema.api.gestionProductos "Encargado A solicita cambiar el precio a $4.900"
            sistema.api.gestionProductos -> sistema.api.seguridad "Resolver el local y autorizar la edición"
            sistema.api.gestionProductos -> sistema.api.validacion "Validar campos editables y precio"
            sistema.api.gestionProductos -> sistema.api.modelos "Aplicar el cambio al producto del local A"
            sistema.api.modelos -> sistema.baseDatos "Guardar el precio vigente"
            sistema.clientesWeb -> sistema.api.catalogo "Recargar el menú del local A"
            sistema.api.catalogo -> sistema.api.modelos "Leer el producto disponible a $4.900"
            sistema.clientesMovil -> sistema.api.catalogo "Recargar el mismo menú"
            sistema.api.catalogo -> sistema.api.modelos "Leer la misma oferta a $4.900"
            autoLayout tb
        }

        dynamic sistema.api "DIN02_Reconfirmar" "Precio actualizado antes de aceptar la compra" {
            title "Precio actualizado antes de aceptar la compra"
            sistema.clientesWeb -> sistema.api.confirmarPedido "Solicitar dos unidades con precio visto de $4.900"
            sistema.api.confirmarPedido -> sistema.api.seguridad "Identificar al cliente"
            sistema.api.confirmarPedido -> sistema.api.modelos "Detectar precio vigente de $5.100 y requerir nueva aceptación por $10.200"
            sistema.clientesWeb -> sistema.api.confirmarPedido "Cliente acepta expresamente el nuevo total de $10.200"
            sistema.api.confirmarPedido -> sistema.api.modelos "Volver a validar oferta y fijar dos unidades a $5.100"
            sistema.api.confirmarPedido -> sistema.api.registroPedidos "Registrar la compra por $10.200 con los valores aceptados"
            sistema.api.registroPedidos -> sistema.baseDatos "Completar escritura conjunta y habilitar la entrega del número"
            autoLayout tb
        }

        dynamic sistema.api "DIN03_PrecioFijado" "Edición durante una confirmación ya aceptada" {
            title "Edición durante una confirmación ya aceptada"
            sistema.clientesMovil -> sistema.api.confirmarPedido "Confirmar dos unidades a $4.900"
            sistema.api.confirmarPedido -> sistema.api.seguridad "Verificar identidad del cliente"
            sistema.api.confirmarPedido -> sistema.api.modelos "Aceptar y fijar de forma atómica dos unidades a $4.900"
            sistema.panel -> sistema.api.gestionProductos "Solicitar el cambio del catálogo a $5.100 durante el registro"
            sistema.api.gestionProductos -> sistema.api.seguridad "Verificar encargado y propiedad del producto"
            sistema.api.gestionProductos -> sistema.api.validacion "Validar nuevo precio"
            sistema.api.confirmarPedido -> sistema.api.registroPedidos "Entregar los valores fijados y el total de $9.800"
            sistema.api.registroPedidos -> sistema.baseDatos "Completar pedido y líneas por $9.800 y habilitar la entrega del número"
            sistema.api.gestionProductos -> sistema.api.modelos "Aplicar el nuevo precio al menú del local"
            sistema.api.modelos -> sistema.baseDatos "Guardar $5.100 para compras posteriores"
            autoLayout tb
        }

        dynamic sistema.api "DIN04_Indisponible" "Producto pausado antes de confirmar" {
            title "Producto pausado antes de confirmar"
            sistema.clientesMovil -> sistema.api.confirmarPedido "Enviar carrito con un producto previamente disponible"
            sistema.api.confirmarPedido -> sistema.api.seguridad "Verificar la identidad"
            sistema.api.confirmarPedido -> sistema.api.modelos "Detectar el producto pausado y rechazar la confirmación para que el cliente corrija el carrito"
            autoLayout tb
        }

        dynamic sistema.api "DIN05_Comprobante" "Consultar el comprobante y denegar acceso ajeno" {
            title "Consultar el comprobante y denegar acceso ajeno"
            sistema.clientesWeb -> sistema.api.consultarPedidos "Cliente titular solicita su comprobante"
            sistema.api.consultarPedidos -> sistema.api.seguridad "Resolver identidad del cliente"
            sistema.api.consultarPedidos -> sistema.api.registroPedidos "Buscar por número y titular"
            sistema.api.registroPedidos -> sistema.baseDatos "Leer líneas históricas y total de $9.800"
            sistema.panel -> sistema.api.consultarPedidos "Encargado A abre el pedido recibido"
            sistema.api.consultarPedidos -> sistema.api.seguridad "Resolver el local A de la cuenta"
            sistema.api.consultarPedidos -> sistema.api.registroPedidos "Buscar por número y local A"
            sistema.api.registroPedidos -> sistema.baseDatos "Leer el mismo comprobante"
            sistema.panel -> sistema.api.consultarPedidos "Encargado B intenta abrir el mismo número"
            sistema.api.consultarPedidos -> sistema.api.seguridad "Resolver el local B de la cuenta"
            sistema.api.consultarPedidos -> sistema.api.registroPedidos "Restringir la búsqueda al local B"
            sistema.api.registroPedidos -> sistema.baseDatos "Consulta sin coincidencia autorizada; el detalle no se entrega"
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
