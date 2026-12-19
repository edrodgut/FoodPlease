# ![FoodPlease · Menús y pedidos para restaurantes](docs/assets/foodplease.svg)

Los restaurantes administran una sola carta para web y móvil. Los clientes eligen productos de un local y confirman el total en pesos chilenos (CLP). Ambas partes pueden consultar el comprobante con los precios originales, aunque después cambie la carta.

[Explorar el menú](https://foodplease-production-04001ab2.up.railway.app/web/) · [Abrir la vista móvil](https://foodplease-production-04001ab2.up.railway.app/mobile/) · [Acceder al panel de locales](https://foodplease-production-04001ab2.up.railway.app/locales/) · [Consultar la API pública](https://foodplease-production-04001ab2.up.railway.app/api/v1/locales/)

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

## Cómo funciona

| Paso | Cliente | Restaurante |
| --- | --- | --- |
| 1. Menú | Consulta los productos disponibles sin iniciar sesión. | Publica productos y actualiza su precio y disponibilidad. |
| 2. Pedido | Revisa el carrito e inicia sesión para confirmar. | Recibe el pedido en el panel de su local. |
| 3. Comprobante | Consulta las cantidades, los precios aceptados y el total en su historial. | Revisa el detalle del pedido recibido. |

**Si cambia un precio**, FoodPlease muestra el nuevo total y solicita otra confirmación. Si se pierde la respuesta, el cliente puede reintentar la misma solicitud sin duplicar el pedido.

El flujo termina cuando el local recibe el pedido. Los cobros, el despacho y el seguimiento de repartidores quedan fuera del alcance de esta versión.

## Guía del repositorio

[Instalación local](#inicio-rápido) · [Pruebas](#compilación-y-pruebas) · [API REST](docs/API.md) · [Despliegue en Railway](#despliegue-web) · [Android](#android) · [Contribuir](CONTRIBUTING.md)

> [!NOTE]
> Los enlaces de arriba abren la versión publicada en Railway. El registro de clientes con alias e inicio de sesión automático está disponible en desarrollo y pendiente de publicación.

## Arquitectura

```mermaid
flowchart LR
    Web[Web] --> API[API Django]
    Mobile[Móvil en navegador] --> API
    Android[Android con Capacitor] --> API
    Panel[Panel de locales] --> API
    API --> DB[(SQLite)]
```


| Componente | Responsabilidad | Ubicación |
|---|---|---|
| Clientes web y móvil | Consultar locales y productos disponibles, gestionar un carrito de un solo local, confirmar la compra y consultar pedidos propios. | [Entradas de React](src/entries) |
| Panel de locales | Crear productos, editar precios, pausar o reactivar la oferta y consultar los pedidos recibidos por el local autenticado. | [LocalPanel.tsx](src/components/LocalPanel.tsx) |
| API y persistencia | Autenticar sesiones, aplicar permisos por titular y local, validar la oferta y registrar cabecera y líneas de pedido en una transacción. | [Aplicación Django](lab/sp01/backend/apps/menu) |
| Cliente Android | Empaquetar la interfaz móvil con Capacitor y conectarla al backend por HTTPS. | [Proyecto Android](android) |

React, TypeScript y Tailwind CSS implementan las interfaces. Vite genera tres compilaciones independientes en `dist/web`, `dist/mobile` y `dist/locales`. Django utiliza SQLite para el catálogo y los pedidos. Los importes son enteros en pesos chilenos (CLP). La confirmación del pedido no genera cobros.

## Inicio rápido

Necesitas Git, Python 3.12 y Node.js 22.12 o superior con npm. Si ya tienes el repositorio, abre PowerShell en la raíz y comienza con la creación del entorno virtual.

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

El [Dockerfile](Dockerfile) compila las interfaces con Node y arranca Django con Gunicorn. WhiteNoise sirve sus recursos en `/web/`, `/mobile/` y `/locales/`. Para reproducir la compilación localmente, construye la imagen desde la raíz con `docker build -t foodplease .`.

| Configuración | Valor esperado |
|---|---|
| `DJANGO_SECRET_KEY` | Secreto persistente suministrado por el entorno. |
| `FOODPLEASE_HOSTS` | Nombres de host permitidos, separados por comas, sin esquema ni ruta. |
| `PORT` | Puerto HTTP interno del proceso. Por defecto, `8000`. |
| `/data` | Volumen persistente con escritura para el usuario del contenedor. SQLite se almacena en `/data/foodplease.sqlite3`. |

En Railway, monta un volumen persistente en `/data` y configura una sola instancia con acceso HTTPS. Los ajustes de despliegue activan cookies seguras para sesión y CSRF. Al arrancar, el contenedor aplica las migraciones. Los datos de muestra y las cuentas se cargan por separado. Para validar la persistencia, crea un pedido, reinicia la instancia conservando el volumen y vuelve a abrir el comprobante desde el cliente y desde el panel.

## Android

El proyecto Android consume la compilación móvil. Sustituye el dominio de ejemplo por el origen HTTPS del backend accesible desde el dispositivo. Define la variable **antes** del build: Vite incorpora ese valor en la aplicación.

```powershell
$env:VITE_FOODPLEASE_API_ORIGIN = "https://foodplease.example.com"
npm.cmd run build
npx.cmd cap sync android
npx.cmd cap open android
```

En Android Studio, compila el proyecto y comprueba en un dispositivo o emulador el inicio de sesión, la lectura del catálogo y la recuperación de un pedido. La sincronización de Capacitor prepara los recursos del proyecto Android; la generación del APK y su ejecución en dispositivo son pasos posteriores.
