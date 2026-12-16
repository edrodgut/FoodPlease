// FoodPlease | MVP desplegado el 15 de diciembre de 2026
// Fuente: https://github.com/edrodgut/FoodPlease (main)
// Base pública: https://foodplease-production-04001ab2.up.railway.app
// C2 separa aplicaciones lógicas. D1 muestra dónde se ejecutan.
// Alcance: pago simulado. Quedan fuera los cobros reales, el reparto y la distribución de un APK.
// Cada vista DIN muestra un recorrido representativo. Los dos clientes usan la misma API.

workspace "FoodPlease | MVP" "Catálogo compartido, gestión del menú y pedidos de un solo local en Railway." {
    !impliedRelationships false
    model {
        cliente = person "Cliente" "Consulta la oferta, confirma su compra y revisa sus pedidos."
        encargado = person "Encargado del local" "Mantiene el menú y consulta los pedidos de su establecimiento."

        fp = softwareSystem "FoodPlease" "Conecta la oferta de cada local con los clientes y conserva el importe de cada compra." {
            web = container "Web de clientes" "Catálogo, carrito, confirmación e historial en /web/." "React, TypeScript, Tailwind CSS" {
                tags "Interfaz"
            }
            movil = container "Web móvil de clientes" "Interfaz táctil en /mobile/. Comparte la cuenta y los pedidos con la web." "React, TypeScript, Tailwind CSS" {
                tags "Interfaz"
            }
            panel = container "Panel de locales" "Aplicación independiente para encargados en /locales/." "React, TypeScript, Tailwind CSS" {
                tags "Interfaz"
                acceso = component "Acceso del encargado" "Inicia y cierra la sesión. Comprueba el rol para mostrar el panel." "LocalPanel.tsx"
                gestion = component "Gestión de productos del local" "Lista productos, cambia precio o disponibilidad y solicita la eliminación." "LocalPanel.tsx"
                alta = component "Alta de producto" "Recoge los datos de un producto del menú." "MenuCreate.tsx"
                bandeja = component "Pedidos recibidos" "Muestra los pedidos recibidos, las líneas y el total." "OrderHistory.tsx"
                http = component "Cliente HTTP del panel" "Envía solicitudes con sesión y protección CSRF. Procesa errores de la API." "panel-api.ts"
            }
            api = container "Aplicación Django" "Expone la API en /api/v1/ y sirve las tres compilaciones de Vite mediante WhiteNoise." "Python 3.12, Django, Gunicorn" {
                sesion = component "Sesiones y autenticación" "Autentica, determina el rol y mantiene la sesión. Django verifica CSRF en las escrituras." "panel_v1.py, Django Auth y middleware"
                catalogo = component "Catálogo público" "Lista locales y productos disponibles por local y categoría." "catalog_v1.py"
                menu = component "Gestión del menú" "Filtra por encargado. Valida altas y cambios. Protege productos vinculados a pedidos." "panel_v1.py · menu"
                pedidos = component "Acceso a pedidos" "Verifica sesión y canal. Filtra por cliente o local antes de devolver el historial o el detalle." "pedidos.py · orders"
                compra = component "Confirmación de compra" "Valida el carrito, comprueba la clave de intento, calcula el total y guarda el comprobante de forma atómica." "pedidos.py · confirm"
                datos = component "Modelos del negocio" "Local, Categoria, Producto, Pedido y LineaPedido. Cada línea conserva su cantidad y precio unitario." "models.py · ORM de Django"
            }
            db = container "Datos persistentes" "Usuarios, sesiones, locales, categorías, productos, pedidos y líneas en /data/foodplease.sqlite3." "SQLite" {
                tags "Almacenamiento"
            }
        }

        cliente -> fp "Consulta el menú, confirma y revisa pedidos"
        encargado -> fp "Publica la oferta y consulta pedidos recibidos"
        cliente -> web "Compra desde el escritorio"
        cliente -> movil "Compra desde el teléfono"
        encargado -> panel "Gestiona su local"
        web -> api "Consulta el catálogo, inicia sesión y gestiona pedidos propios" "HTTPS/JSON"
        movil -> api "Consulta el catálogo, inicia sesión y gestiona pedidos propios" "HTTPS/JSON"
        panel -> api "Gestiona la sesión, el menú y los pedidos de su local" "HTTPS/JSON"
        api -> db "Lee y escribe en transacciones" "ORM de Django"

        encargado -> acceso "Se identifica"
        encargado -> gestion "Administra el menú"
        encargado -> bandeja "Revisa pedidos"
        gestion -> alta "Abre el formulario"
        acceso -> http "Solicita o cierra la sesión"
        gestion -> http "Consulta, actualiza o elimina productos"
        alta -> http "Envía el producto"
        bandeja -> http "Obtiene pedidos con sus líneas"
        http -> api "Consume /api/v1/" "HTTPS/JSON"

        web -> catalogo "Consulta la oferta"
        movil -> catalogo "Consulta la oferta"
        web -> sesion "Inicia sesión"
        movil -> sesion "Inicia sesión"
        panel -> sesion "Inicia sesión de encargado"
        panel -> catalogo "Consulta los nombres de los locales"
        panel -> menu "Gestiona /panel/productos/"
        web -> pedidos "Confirma o consulta /pedidos/"
        movil -> pedidos "Confirma o consulta /pedidos/"
        panel -> pedidos "Consulta /panel/pedidos/"
        sesion -> db "Guarda y recupera usuarios y sesiones" "ORM"
        catalogo -> datos "Filtra la oferta vigente"
        menu -> datos "Comprueba propiedad y actualiza el catálogo"
        pedidos -> datos "Determina el local y limita los resultados"
        pedidos -> compra "Delega la confirmación de un cliente autenticado"
        compra -> datos "Consulta intentos y productos. Registra el pedido y sus líneas"
        datos -> db "Ejecuta consultas y escrituras" "SQL"

        deploymentEnvironment "Railway" {
            deploymentNode "Navegador de escritorio" {
                containerInstance web
            }
            deploymentNode "Navegador móvil" {
                containerInstance movil
            }
            deploymentNode "Navegador del encargado" {
                containerInstance panel
            }
            deploymentNode "Railway · production" "Dominio público con HTTPS. Railway dirige el tráfico al puerto del servicio." "Railway" {
                deploymentNode "Servicio FoodPlease" "Una réplica. Gunicorn escucha en PORT. WhiteNoise sirve /web/, /mobile/ y /locales/." "Docker, Gunicorn, WhiteNoise" {
                    containerInstance api
                }
                deploymentNode "Volumen foodplease-volume" "Montado en /data. El archivo SQLite permanece fuera de la capa efímera del contenedor." "Volumen persistente" {
                    containerInstance db
                }
            }
        }
    }

    views {
        systemContext fp "C1_Contexto" "Actores y responsabilidades del MVP." {
            include *
            autoLayout lr
        }
        container fp "C2_Contenedores" "Tres interfaces independientes comparten una aplicación Django y una base SQLite." {
            include *
            autoLayout lr
        }
        component panel "C3_GestionMenu" "La interfaz delega las operaciones y la autorización al servidor." {
            include *
            autoLayout lr
        }
        component api "C3_API_Django" "Acceso al catálogo, autenticación y gestión del menú." {
            include web movil panel sesion catalogo menu datos db
            autoLayout lr
        }
        component api "C3_Pedidos" "La consulta aplica el ámbito del usuario y la confirmación fija los importes." {
            include web movil panel pedidos compra datos db
            autoLayout lr
        }
        deployment fp "Railway" "D1_Railway" "Las interfaces se ejecutan en los navegadores. Un servicio Docker sirve los archivos y la API." {
            include *
            autoLayout lr
        }

        dynamic api "DIN01_Menu" "El precio publicado por el encargado aparece en la siguiente consulta del catálogo." {
            panel -> menu "PATCH de precio para un producto del menú"
            menu -> datos "Filtra por local del encargado y modifica el precio"
            datos -> db "Guarda el precio vigente"
            movil -> catalogo "Consulta los productos disponibles del local"
            catalogo -> datos "Obtiene la oferta actualizada"
            autoLayout lr
        }

        dynamic api "DIN02_Reconfirmar" "Cambio previo a la validación. El cliente debe aceptar el nuevo total antes de comprar." {
            web -> pedidos "Envía el carrito con el precio visto"
            pedidos -> compra "Valida la solicitud del cliente"
            compra -> datos "Detecta una diferencia y devuelve HTTP 409 PRECIO_MODIFICADO sin crear el pedido"
            web -> pedidos "Tras la aceptación explícita, envía el precio actualizado"
            pedidos -> compra "Vuelve a validar el carrito completo"
            compra -> datos "Si coincide, registra pedido y líneas en una transacción"
            autoLayout lr
        }

        // Ejemplo numérico de la prueba de concurrencia, independiente del catálogo inicial.
        dynamic api "DIN03_PrecioFijado" "Una edición concurrente no cambia las dos unidades aceptadas a $4.900 CLP." {
            movil -> pedidos "Solicita dos unidades a $4.900"
            pedidos -> compra "Procesa el intento del cliente"
            compra -> datos "Valida y fija dos precios unitarios de $4.900 dentro de la transacción"
            panel -> menu "Solicita cambiar el precio a $5.100 durante la confirmación"
            compra -> datos "Registra las líneas y el total aceptado de $9.800"
            menu -> datos "Actualiza el producto a $5.100 sin recalcular las líneas del pedido"
            movil -> pedidos "Reintenta con la misma clave y el mismo contenido"
            pedidos -> compra "Comprueba si el intento ya se completó"
            compra -> datos "Recupera el comprobante original de $9.800 sin duplicar el pedido"
            autoLayout lr
        }

        dynamic api "DIN04_Indisponible" "Si el producto se pausa antes de la validación, el carrito requiere una corrección." {
            panel -> menu "Pausa un producto de su local"
            menu -> datos "Actualiza la disponibilidad"
            movil -> pedidos "Intenta comprar el producto pausado"
            pedidos -> compra "Revisa el carrito"
            compra -> datos "Detecta el producto no disponible y devuelve HTTP 409 PRODUCTO_INDISPONIBLE"
            autoLayout lr
        }

        dynamic api "DIN05_Comprobante" "El cliente y el local destinatario consultan las mismas líneas con permisos distintos." {
            web -> pedidos "GET /api/v1/pedidos/ con sesión de cliente"
            pedidos -> datos "Filtra por cliente y recupera líneas y totales históricos"
            panel -> pedidos "GET /api/v1/panel/pedidos/ con sesión de encargado"
            pedidos -> datos "Limita la consulta al local asociado a la cuenta"
            autoLayout lr
        }

        styles {
            element "Element" {
                background "#264653"
                color "#ffffff"
                shape RoundedBox
            }
            element "Person" {
                shape Person
                background "#19324c"
            }
            element "Software System" {
                background "#a83d16"
            }
            element "Interfaz" {
                background "#b74416"
            }
            element "Component" {
                background "#136860"
            }
            element "Almacenamiento" {
                shape Cylinder
                background "#504978"
            }
            element "Deployment Node" {
                background "#f6f8fb"
                color "#22364b"
                stroke "#8395a4"
                shape Box
            }
            relationship "Relationship" {
                color "#435567"
                thickness 2
            }
        }
    }
}
