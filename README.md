# FoodPlease

FoodPlease permite a los locales de comida publicar su menú y recibir pedidos desde dos canales de clientes: web y móvil. Los tres frontends comparten una API y un catálogo. El menú refleja el precio vigente al recargar; cada comprobante conserva el precio unitario que el cliente aceptó.

## Arquitectura

| Componente | Responsabilidad | Ubicación |
|---|---|---|
| Clientes web y móvil | Consultar locales y productos disponibles, gestionar un carrito de un solo local, confirmar la compra y consultar pedidos propios. | [Entradas de React](src/entries) |
| Panel de locales | Crear productos, editar precios, pausar o reactivar la oferta y consultar los pedidos recibidos por el local autenticado. | [LocalPanel.tsx](src/components/LocalPanel.tsx) |
| API y persistencia | Autenticar sesiones, aplicar permisos por titular y local, validar la oferta y registrar cabecera y líneas de pedido en una transacción. | [Aplicación Django](lab/sp01/backend/apps/menu) |
| Cliente Android | Empaquetar la interfaz móvil con Capacitor y conectarla al backend por HTTPS. | [Proyecto Android](android) |

React, TypeScript y Tailwind CSS implementan las interfaces. Vite genera tres compilaciones independientes en `dist/web`, `dist/mobile` y `dist/locales`. Django utiliza SQLite para el catálogo y los pedidos. Los importes son enteros en pesos chilenos (CLP). El flujo actual usa pago simulado.

## Inicio rápido

Se necesitan Git, Python 3.12 y Node.js 22.12 o superior con npm. Ejecuta estos comandos en PowerShell:

```powershell
git clone https://github.com/edrodgut/FoodPlease.git
cd FoodPlease
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-lab.txt
npm.cmd ci
.\.venv\Scripts\python.exe scripts/lab.py init
.\.venv\Scripts\python.exe scripts/lab.py seed
.\.venv\Scripts\python.exe scripts/lab.py cuentas
```

En macOS y Linux, crea el entorno con `python3.12 -m venv .venv` y usa `.venv/bin/python` y `npm` en los comandos siguientes. `init` genera la configuración local y aplica las migraciones. Ejecuta `seed` una vez sobre una base vacía. Con `cuentas` defines las contraseñas de los encargados `a@foodplease.demo` y `b@foodplease.demo` y del cliente `cliente@foodplease.demo`.

Abre una terminal por proceso, siempre desde la raíz del repositorio.

| Proceso | Comando en PowerShell | Acceso local |
|---|---|---|
| API | `.\.venv\Scripts\python.exe scripts/lab.py serve` | http://127.0.0.1:8000/api/v1/locales/ |
| Cliente móvil en navegador | `npm.cmd run dev:mobile` | http://127.0.0.1:5173 |
| Cliente web | `npm.cmd run dev:web` | http://127.0.0.1:5174 |
| Panel de locales | `npm.cmd run dev:locales` | http://127.0.0.1:5175 |

Vite reenvía las peticiones a `/api/v1/` hacia Django en el puerto 8000. Para probar cliente y encargado simultáneamente, abre perfiles de navegador separados: las cookies de sesión se comparten entre puertos del mismo host. Los datos persisten en `.foodplease/sp01.sqlite3` entre reinicios.

## API HTTP

Las rutas de la tabla son relativas a `/api/v1/`. Las operaciones de escritura utilizan una cookie de sesión cuando corresponde y protección CSRF. Obtén el token con `GET csrf/`, conserva las cookies y envía el valor de `csrfToken` en la cabecera `X-CSRFToken`. Obtén un token nuevo después de iniciar sesión.

| Operación | Método y ruta | Acceso |
|---|---|---|
| Consultar locales y oferta disponible | `GET locales/`, `GET productos/?local_id=1&categoria_id=3` | Público. El filtro de categoría es opcional. |
| Iniciar, consultar y cerrar sesión | `POST sesion/`, `GET sesion/`, `DELETE sesion/` | El inicio recibe `correo` y `contrasena`. |
| Listar o crear productos | `GET panel/productos/`, `POST panel/productos/` | Encargado. El servidor asigna el local desde la sesión. |
| Consultar, actualizar o eliminar un producto | `GET`, `PATCH`, `DELETE panel/productos/{id}/` | Encargado del local. Cada PATCH modifica `precio` o `disponible`. Un producto con pedidos puede pausarse; la eliminación devuelve 409. |
| Confirmar una compra | `POST pedidos/` | Cliente autenticado. Requiere `Idempotency-Key` con un UUID. |
| Consultar pedidos propios | `GET pedidos/`, `GET pedidos/{id}/` | Cliente titular. |
| Consultar pedidos recibidos | `GET panel/pedidos/`, `GET panel/pedidos/{id}/` | Encargado del local destinatario. |

### Confirmación y cambios de precio

Para confirmar dos unidades del producto 41 a $4.900, el cliente envía este cuerpo a `POST /api/v1/pedidos/`:

```json
{
  "lineas": [
    { "producto_id": 41, "cantidad": 2, "precio_visto": 4900 }
  ]
}
```

Si la oferta sigue vigente, la API responde **201** con el número de pedido, las líneas aceptadas y el total de **$9.800**. Si el precio cambió antes de aceptar, responde **409** con `PRECIO_MODIFICADO` y la cotización actualizada. El cliente debe revisar el total y confirmar de nuevo. Si el producto está pausado, la API devuelve `PRODUCTO_INDISPONIBLE`.

Una edición posterior del menú conserva los $9.800 en el comprobante. Si se pierde la respuesta de una compra ya aceptada, repetir la petición con la misma cuenta, clave y cuerpo devuelve **200** con el pedido original. Reutilizar esa clave para un cuerpo distinto devuelve **409** con `CLAVE_REUTILIZADA`.

## Compilación y pruebas

En [pruebas/](pruebas/) se agrupan las pruebas automatizadas y los scripts de verificación. Las [evidencias](evidence/) incluyen capturas y resultados de ejecuciones anteriores.

```powershell
npm.cmd run build
.\.venv\Scripts\python.exe scripts/lab.py check
.\.venv\Scripts\python.exe scripts/lab.py test
.\.venv\Scripts\python.exe pruebas/confirmacion_concurrente.py
```

El build comprueba TypeScript y genera las tres salidas. Para inspeccionar los archivos compilados, ejecuta `npm.cmd run preview:web`, `preview:mobile` o `preview:locales` con el prefijo `npm.cmd run` y mantén la API activa. Las pruebas de Django usan una base de pruebas; el ensayo de concurrencia utiliza una base temporal y comprueba que una edición simultánea del catálogo conserva el total aceptado.

## Despliegue web

El [Dockerfile](Dockerfile) compila las interfaces con Node y arranca Django con Gunicorn. WhiteNoise sirve sus recursos en `/web/`, `/mobile/` y `/locales/`. Construye la imagen desde la raíz con `docker build -t foodplease .`.

| Configuración | Valor esperado |
|---|---|
| `DJANGO_SECRET_KEY` | Secreto persistente suministrado por el entorno. |
| `FOODPLEASE_HOSTS` | Nombres de host permitidos, separados por comas, sin esquema ni ruta. |
| `PORT` | Puerto HTTP interno del proceso. Por defecto, `8000`. |
| `/data` | Volumen persistente con escritura para el usuario del contenedor. SQLite se almacena en `/data/foodplease.sqlite3`. |

Configura una instancia con volumen y un punto de entrada HTTPS: los ajustes de despliegue activan cookies seguras para sesión y CSRF. Al arrancar, el contenedor aplica las migraciones. Los datos de muestra y las cuentas se cargan por separado. Para validar la persistencia, crea un pedido, reinicia la instancia conservando el volumen y vuelve a abrir el comprobante desde el cliente y desde el panel.

## Android

El proyecto Android consume la compilación móvil. Sustituye el dominio de ejemplo por el origen HTTPS del backend accesible desde el dispositivo. Define la variable **antes** del build: Vite incorpora ese valor en la aplicación.

```powershell
$env:VITE_FOODPLEASE_API_ORIGIN = "https://foodplease.example.com"
npm.cmd run build
npx.cmd cap sync android
npx.cmd cap open android
```

En Android Studio, compila el proyecto y comprueba en un dispositivo o emulador el inicio de sesión, la lectura del catálogo y la recuperación de un pedido. La sincronización de Capacitor prepara los recursos del proyecto Android; la generación del APK y su ejecución en dispositivo son pasos posteriores.
