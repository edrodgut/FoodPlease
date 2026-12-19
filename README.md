# FoodPlease

FoodPlease incluye tres interfaces en React y TypeScript para clientes web, clientes móviles y encargados de locales. Las tres consumen una API REST en Django y comparten un catálogo almacenado en SQLite. Cada pedido conserva los precios unitarios aceptados por el cliente en pesos chilenos (CLP).

[Explorar el menú](https://foodplease-production-04001ab2.up.railway.app/web/) · [Abrir la vista móvil](https://foodplease-production-04001ab2.up.railway.app/mobile/) · [Acceder al panel de locales](https://foodplease-production-04001ab2.up.railway.app/locales/) · [Consultar la API pública](https://foodplease-production-04001ab2.up.railway.app/api/v1/locales/)

[Arquitectura](docs/ARCHITECTURE.md) · [API REST](docs/API.md) · [Desarrollo](docs/DEVELOPMENT.md) · [Despliegue](docs/DEPLOYMENT.md) · [Hoja de ruta](docs/ROADMAP.md) · [Contribuir](CONTRIBUTING.md)

## Cómo funciona

| Paso | Cliente | Restaurante |
| --- | --- | --- |
| 1. Menú | Consulta los productos disponibles sin iniciar sesión. | Publica productos y actualiza su precio y disponibilidad. |
| 2. Pedido | Revisa el carrito e inicia sesión para confirmar. | Recibe el pedido en el panel de su local. |
| 3. Comprobante | Consulta las cantidades, los precios aceptados y el total en su historial. | Revisa el detalle del pedido recibido. |

**Si cambia un precio**, FoodPlease muestra el nuevo total y solicita otra confirmación. Si se pierde la respuesta, el cliente puede reintentar la misma solicitud sin duplicar el pedido.

El cliente y el encargado pueden eliminar un pedido desde su detalle. La confirmación lo retira de **Activos** para ambos y conserva el comprobante en **Eliminados**. El encargado debe indicar un motivo. Si elige **Otro**, debe escribir un comentario visible para el cliente. Pulsa **Actualizar pedidos** para ver los cambios de la otra parte.
 Los cobros, el despacho y el seguimiento de repartidores quedan fuera del alcance de esta versión.

## Estructura

| Directorio | Contenido |
| --- | --- |
| [android/](android/) | Proyecto nativo de Capacitor para Android. |
| [backend/](backend/) | Django, configuración, datos iniciales y pruebas. |
| [docs/](docs/) | Arquitectura, contratos HTTP, instalación y despliegue. |
| [frontend/](frontend/) | Interfaces de cliente y panel de locales con React, TypeScript y Vite. |
| [scripts/](scripts/) | Administración local, compilación y verificaciones. |

## Inicio rápido

Usa Python 3.12 y Node.js 22.12 o superior. Desde la raíz del repositorio en PowerShell, prepara el entorno local.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements-dev.txt
npm.cmd --prefix frontend ci
.\.venv\Scripts\python.exe scripts/dev.py init
```

Solo en una base vacía, ejecuta `.\.venv\Scripts\python.exe scripts/dev.py seed` y después `.\.venv\Scripts\python.exe scripts/dev.py cuentas` para definir las contraseñas de prueba.

Inicia la API con `.\.venv\Scripts\python.exe scripts/dev.py serve` y, en otra terminal, ejecuta `npm.cmd --prefix frontend run dev:web`. Abre [la aplicación local](http://127.0.0.1:5174/). Consulta la [guía de desarrollo](docs/DEVELOPMENT.md) para iniciar el panel y la vista móvil.

## Cuentas de prueba

### Crear una cuenta de cliente en desarrollo

En la aplicación web o móvil, selecciona **Iniciar sesión → Regístrate**. Elige un alias ficticio y confirma una contraseña de prueba de 8 a 128 caracteres. Evita datos personales y contraseñas que uses en otros servicios.

- El alias debe tener entre 3 y 30 caracteres y comenzar con una letra. Usa letras de la A a la Z sin acentos, números o guion bajo.
- `Pizza_42` y `pizza_42` identifican la misma cuenta. El registro no admite direcciones de correo, puntos ni el signo `@`.
- Al registrarte, se inicia tu sesión de cliente. Para volver a entrar, usa el mismo alias y contraseña.

### Usar una cuenta predefinida

Selecciona **Iniciar sesión** en la interfaz correspondiente. Escribe el identificador completo, incluido `@foodplease.demo`, y la contraseña configurada durante la [instalación local](#inicio-rápido). Estas cuentas ya existen después de ejecutar `seed` y `cuentas`. El registro público solo crea clientes.

| Acceso | Identificador predefinido |
| --- | --- |
| Cliente web o móvil | `cliente@foodplease.demo` |
| Panel de Local A | `a@foodplease.demo` |
| Panel de Local B | `b@foodplease.demo` |

El registro con alias está disponible en desarrollo y pendiente de publicación en Railway.

## Compilación y pruebas

```powershell
npm.cmd --prefix frontend run build
.\.venv\Scripts\python.exe scripts/dev.py test
```

Consulta las [pruebas adicionales](docs/DEVELOPMENT.md#comprobaciones-adicionales) y las instrucciones para [Railway](docs/DEPLOYMENT.md#despliegue-web) y [Android](docs/DEPLOYMENT.md#android).
