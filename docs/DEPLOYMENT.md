# Despliegue

## Despliegue web

El [Dockerfile](../Dockerfile) compila las interfaces con Node y arranca Django con Gunicorn. WhiteNoise sirve sus recursos en `/web/`, `/mobile/` y `/locales/`. Para reproducir la compilación localmente, construye la imagen desde la raíz con `docker build -t foodplease .`.

| Configuración | Valor esperado |
|---|---|
| `DJANGO_SECRET_KEY` | Secreto persistente suministrado por el entorno. |
| `FOODPLEASE_HOSTS` | Nombres de host permitidos, separados por comas, sin esquema ni ruta. |
| `PORT` | Puerto HTTP interno del proceso. Por defecto, `8000`. |
| `/data` | Volumen persistente con escritura para el usuario del contenedor. SQLite se almacena en `/data/foodplease.sqlite3`. |

En Railway, monta un volumen persistente en `/data` y configura una sola instancia con acceso HTTPS. Los ajustes de despliegue activan cookies seguras para sesión y CSRF. Al arrancar, el contenedor aplica las migraciones. Los datos de muestra y las cuentas se cargan por separado. Para validar la persistencia, crea un pedido, reinicia la instancia conservando el volumen y vuelve a abrir el comprobante desde el cliente y desde el panel.

El contexto de Docker es la raíz del repositorio. La imagen sirve las tres interfaces desde `frontend/dist/` y usa `backend/config/deploy_wsgi.py`. Mantén el nombre y el montaje del volumen existente al actualizar Railway.

## Android

El proyecto Android consume la compilación móvil. Sustituye el dominio de ejemplo por el origen HTTPS del backend accesible desde el dispositivo. Define la variable **antes** del build: Vite incorpora ese valor en la aplicación.

```powershell
Push-Location frontend
$env:VITE_FOODPLEASE_API_ORIGIN = "https://foodplease.example.com"
npm.cmd run build
npx.cmd cap sync android
npx.cmd cap open android
Pop-Location
```

En Android Studio, compila el proyecto y comprueba en un dispositivo o emulador el inicio de sesión, la lectura del catálogo y la recuperación de un pedido. La sincronización de Capacitor prepara los recursos del proyecto Android; la generación del APK y su ejecución en dispositivo son pasos posteriores.
