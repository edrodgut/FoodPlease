# Alcance de Sumativa 3

Fecha de preparación: 1 de diciembre de 2026.

Objetivo: entregar el proyecto publicado en GitHub, las vistas existentes del mockup con sus primeras interacciones y un informe con la propuesta de integración móvil/web. No se agregan pantallas a las ya definidas.

| Interfaz | Alcance visual |
| --- | --- |
| Clientes móvil y web | Inicio, exploración, restaurante, producto, carrito, confirmación, seguimiento, perfil y acceso |
| Locales web adaptable | Acceso, menú, filtros, editor de producto y confirmación de eliminación |

## Acuerdos que se conservan

1. Entradas y compilaciones independientes para clientes y locales; sin enlaces cruzados.
2. Mismas funciones principales previstas para clientes web/móvil.
3. Panel de locales web adaptable; no se crea otra aplicación móvil para locales.
4. React/Tailwind como interfaz; Django y API compartida como integración futura.
5. Autorización por rol y por local como obligación futura del servidor; este prototipo no la implementa.

## Límites

Las simulaciones existentes del cliente no constituyen procesos comerciales reales. El panel no escribe ni elimina datos y su acceso no autentica usuarios. No hay sincronización, pagos, GPS, envío de correo, API Django ni persistencia compartida. El móvil es una presentación web, sin APK.

Esta etapa se limita a vistas y primeras interacciones sin lógica asociada. Esta entrega se prepara conforme a ese alcance, sin declarar terminado el MVP.
