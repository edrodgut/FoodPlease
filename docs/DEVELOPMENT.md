# Desarrollo local

## Inicio rápido

Necesitas Git, Python 3.12 y Node.js 22.12 o superior con npm. Si ya tienes el repositorio, abre PowerShell en la raíz y comienza con la creación del entorno virtual.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements-dev.txt
npm.cmd --prefix frontend ci
.\.venv\Scripts\python.exe scripts/dev.py init
.\.venv\Scripts\python.exe scripts/dev.py seed
.\.venv\Scripts\python.exe scripts/dev.py cuentas
```

En macOS y Linux, crea el entorno con `python3.12 -m venv .venv` y usa `.venv/bin/python` y `npm` en los comandos siguientes. `init` genera la configuración local y aplica las migraciones. Ejecuta `seed` una vez sobre una base vacía. Con `cuentas` defines las contraseñas de los encargados `a@foodplease.demo` y `b@foodplease.demo` y del cliente `cliente@foodplease.demo`.

Abre una terminal por proceso, siempre desde la raíz del repositorio.

| Proceso | Comando en PowerShell | Acceso local |
|---|---|---|
| API | `.\.venv\Scripts\python.exe scripts/dev.py serve` | http://127.0.0.1:8000/api/v1/locales/ |
| Cliente móvil en navegador | `npm.cmd --prefix frontend run dev:mobile` | http://127.0.0.1:5173 |
| Cliente web | `npm.cmd --prefix frontend run dev:web` | http://127.0.0.1:5174 |
| Panel de locales | `npm.cmd --prefix frontend run dev:locales` | http://127.0.0.1:5175 |

Vite reenvía las peticiones a `/api/v1/` hacia Django en el puerto 8000. Para probar cliente y encargado simultáneamente, abre perfiles de navegador separados: las cookies de sesión se comparten entre puertos del mismo host. Los datos persisten en `.foodplease/sp01.sqlite3` entre reinicios.

## Compilación y pruebas

Las [pruebas Django](../backend/tests/) usan una base temporal. Los [scripts de verificación](../scripts/verification/) comprueban los contratos HTTP y el comportamiento concurrente.

```powershell
npm.cmd --prefix frontend run build
.\.venv\Scripts\python.exe scripts/dev.py check
.\.venv\Scripts\python.exe scripts/dev.py test
.\.venv\Scripts\python.exe scripts/verification/concurrency.py
```

El build comprueba TypeScript y genera las tres salidas. Para inspeccionar los archivos compilados, ejecuta `npm.cmd --prefix frontend run preview:web`, `preview:mobile` o `preview:locales` con el prefijo `npm.cmd --prefix frontend run` y mantén la API activa. Las pruebas de Django usan una base de pruebas; el ensayo de concurrencia utiliza una base temporal y comprueba que una edición simultánea del catálogo conserva el total aceptado.

## Comprobaciones adicionales

Desde la raíz, usa el intérprete del entorno virtual para comprobar los 12 ejemplos y los 17 escenarios de los [datos de prueba](../backend/fixtures/).

```powershell
.\.venv\Scripts\python.exe scripts/verification/verificar_ejemplos.py
.\.venv\Scripts\python.exe scripts/verification/verificar_vs01.py
```

Para ejecutar `scripts/verification/preflight_http.py`, inicia Django en modo local con los datos iniciales sin modificar y abre los tres servidores de vista previa en sus puertos predeterminados.

## Actualización desde la estructura anterior

Conserva `.env` y `.foodplease/` en la raíz. Actualiza las dependencias con los comandos de instalación y ejecuta `init` para aplicar las migraciones pendientes. Si ya tienes datos, omite `seed` y `cuentas`. El archivo SQLite local sigue en la misma ruta.

## Fotografías del catálogo

Las imágenes son ilustrativas. Vite incluye los archivos WebP de 1080 × 810 en las compilaciones web y móvil. El [selector de fotos](../frontend/src/data/menu-images.ts) compara el nombre completo del producto sin distinguir mayúsculas y conserva la ilustración predeterminada si no encuentra una coincidencia.

Fuentes de [Unsplash](https://unsplash.com/license) disponibles en el catálogo original.

- [Hamburguesa](https://images.unsplash.com/photo-1568901346375-23c9450c58cd)
- [Ensalada](https://images.unsplash.com/photo-1512621776951-a57141f2eefd)
- [Pizza](https://images.unsplash.com/photo-1574071318508-1cdbab80d002)
- [Sushi](https://images.unsplash.com/photo-1579871494447-9811cf80d66c)

### Portadas de locales

Las tarjetas y cabeceras usan imágenes ilustrativas asociadas al ID del local en [CustomerCatalog.tsx](../frontend/src/components/CustomerCatalog.tsx). Si un local no tiene portada asignada, se muestra el primer producto disponible o la ilustración predeterminada.

- Local A (ID 1) · [Neon Wang, Unsplash](https://unsplash.com/photos/restaurant-dining-area-with-wooden-tables-and-chairs-8pzYcIGvUnU)
- Local B (ID 2) · [Kouji Tsuru, Unsplash](https://unsplash.com/photos/modern-cafe-interior-with-tables-chairs-and-plants-IXzM29iGAz8)
