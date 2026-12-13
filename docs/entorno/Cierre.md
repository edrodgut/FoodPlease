# FoodPlease · Capítulos 15 a 18

## 15. Alcance integrado

El encargado crea, consulta, pausa, reactiva, edita el precio y elimina productos propios. El cliente compra productos de un local. Django valida el precio visto, solicita reconfirmación cuando cambia y conserva el importe aceptado en las líneas del pedido. El cliente y el local consultan el mismo comprobante. La eliminación de productos con historial devuelve 409; pueden pausarse. El total del prototipo suma las líneas en pesos chilenos, con envío a $0 y pago simulado.

## 16. Instalación y operación

En PowerShell, desde una carpeta nueva que contenga el bundle:

~~~powershell
git clone FoodPlease_Cierre.bundle FoodPlease
cd FoodPlease
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-lab.txt
npm.cmd ci
npm.cmd run build
.\.venv\Scripts\python.exe scripts/lab.py init
.\.venv\Scripts\python.exe scripts/lab.py seed
.\.venv\Scripts\python.exe scripts/lab.py cuentas
~~~

Seed se ejecuta una vez sobre una base vacía. Cuentas solicita contraseñas para a@foodplease.demo, b@foodplease.demo y cliente@foodplease.demo. Para iniciar, abrir cuatro terminales en la raíz. Ejecutar en la primera `.\.venv\Scripts\python.exe scripts/lab.py serve`; en las otras, respectivamente, `npm.cmd run preview:web`, `npm.cmd run preview:mobile` y `npm.cmd run preview:locales`. Abrir 127.0.0.1 en los puertos 5174, 5173 y 5175. Usar contextos de navegador separados para cada actor. Detener con Ctrl+C. Respaldar .foodplease y .env con el servicio detenido para restaurar el laboratorio.

**Variante de despliegue.** Dockerfile compila las tres entradas y arranca Gunicorn. Se requiere un servicio de contenedores con HTTPS, una instancia, volumen persistente con escritura en /data, FOODPLEASE_HOSTS con el dominio y DJANGO_SECRET_KEY secreta persistente. El punto de entrada migra la base. Para datos de demostración, ejecutar en consola del contenedor desde /app/lab/sp01/backend: `python manage.py seed_lab /app/docs/arquitectura/paquetes/VS01/datos.json` y `python manage.py cuentas_lab`. Los accesos son /web/, /mobile/ y /locales/. Antes de promoción comprobar sesión, escritura y recuperación tras reemplazar la instancia. Restaurar la imagen anterior junto con una copia compatible del volumen si falla la migración. La prueba local usó directamente el servidor WSGI y un certificado de laboratorio. La imagen Docker y el proveedor Cloud quedan por verificar.

**Android.** La plataforma Capacitor incluye el cliente móvil empaquetado. En PowerShell definir `$env:VITE_FOODPLEASE_API_ORIGIN` con el origen HTTPS real del backend antes de ejecutar `npm.cmd run build`, `npx.cmd cap sync android` y `npx.cmd cap open android`. Compilar desde Android Studio con el SDK del proyecto y probar la sesión, el catálogo y el comprobante en un dispositivo o emulador. Se verificó la sincronización de recursos. La descarga de Gradle 8.11.1 quedó bloqueada por conectividad en el entorno de construcción.

## 17. Matriz de evidencia

| Comprobación | Resultado observado |
|---|---|
| Regresión Django | 29 pruebas aprobadas, incluidas autorización, rechazo de líneas inválidas, pausa, idempotencia y reversión ante un fallo al guardar líneas. |
| CRUD desde navegador | Se creó Sopa de prueba a $2.200, apareció en web y móvil, se eliminó y desapareció de ambos. |
| Reconfirmación | El cliente web seleccionó dos hamburguesas a $4.500. Al cambiar a $4.900 antes de comprar, el formulario pidió revisar el total. La segunda confirmación creó el pedido 1 por $9.800. |
| Edición concurrente | El ensayo con dos conexiones SQLite y dos hilos inició la edición mientras la compra retenía el bloqueo de escritura. La edición dejó el catálogo en $5.100 y el reintento conservó el pedido y su total de $9.800. |
| Recuperación | La vista móvil creó el pedido 2 por $5.100. Después de reiniciar Gunicorn, ambos comprobantes pudieron abrirse y el panel mostró el pedido 1 por $9.800. |

Reproducir la suite con `.\.venv\Scripts\python.exe scripts/lab.py test`. Reproducir el ensayo concurrente con `.\.venv\Scripts\python.exe scripts/verification/confirmacion_concurrente.py`. Se usa una base temporal aislada. Capturas de la ejecución: [web](../../evidence/Cierre/pedido-1.png), [móvil](../../evidence/Cierre/pedido-2.png), [panel](../../evidence/Cierre/panel.png).

## 18. Guion de demostración y cierre

1. Entrar al panel A y mostrar el producto 41. Abrir ambos catálogos en sesiones independientes.
2. Agregar dos unidades al carrito web, modificar el precio desde A y confirmar dos veces, mostrando la solicitud de reconfirmación antes de la segunda acción.
3. Abrir el comprobante y cambiar otra vez el precio en el panel. Mostrar la diferencia entre el precio actual del menú y el precio histórico.
4. Crear otro pedido desde móvil. Reiniciar el servidor con la misma base, abrir ambos comprobantes y actualizar los pedidos recibidos por A.
5. Contrastar las capturas con los importes esperados y declarar el entorno utilizado. Adjuntar la URL pública y la evidencia nativa cuando se ejecuten. Contrastar el informe con el original de semana 10 si el autor lo aporta.
