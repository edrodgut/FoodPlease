# Pruebas de FoodPlease

Ejecuta los comandos en PowerShell desde la raíz del repositorio después del [inicio rápido](../README.md#inicio-rápido).

## Backend

```powershell
.\.venv\Scripts\python.exe scripts/lab.py test
.\.venv\Scripts\python.exe pruebas/confirmacion_concurrente.py
```

Django descubre los casos de menú, catálogo, panel y pedidos en los archivos `test_*.py`. El ensayo de concurrencia usa una base temporal propia para verificar el precio aceptado y el reintento de la compra.

## Contratos y escenarios

```powershell
.\.venv\Scripts\python.exe pruebas/verificar_ejemplos.py
.\.venv\Scripts\python.exe pruebas/verificar_vs01.py
```

Estos comandos comprueban los ejemplos y la especificación VS01. Para contrastar las respuestas de una ejecución, el segundo admite `--observaciones archivo.json`.

## Comprobación HTTP

Con la API local activa, los tres canales compilados en modo preview y los precios iniciales de VS01, ejecuta lo siguiente.

```powershell
.\.venv\Scripts\python.exe pruebas/preflight_http.py
```

El ensayo espera la hamburguesa a $4.500 y la ensalada a $6.200. Si editaste los precios, usa una instalación de prueba separada para conservar tus pedidos.

## Android

Gradle incluye los ejemplos de prueba locales de [test](android/test/) y los instrumentados de [androidTest](android/androidTest/). Estos últimos requieren un emulador o dispositivo. La comprobación del identificador del paquete cubre solo la identidad de la aplicación.

Las capturas y los resultados anteriores están en [evidence](../evidence/) y la [matriz de evidencia](../docs/entorno/Cierre.md#17-matriz-de-evidencia).
