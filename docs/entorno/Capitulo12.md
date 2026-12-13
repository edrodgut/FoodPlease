# FoodPlease · Entorno local para construir VS01

**Capítulo 12 · Entrega 7.** Rama base `herramientas/modern-web-guidance`, commit `d6db780`. El objetivo del preflight es reproducir el prototipo y el backend experimental en una copia limpia, con datos que se puedan volver a crear. La integración funcional se construirá sobre el contrato del capítulo 10.

## Ficha técnica

| Recurso | Configuración y uso |
|---|---|
| Frontends | React, Tailwind y Vite con tres entradas en src/entries. Node 24.24.0 y npm 11.21.3 utilizados en la comprobación. npm ci instala las versiones del package-lock.json. |
| API de laboratorio | Copia de código del experimento SP01 en lab/sp01/backend. Django 5.2.19 y DRF 3.16.1. Se conserva la interfaz experimental /api/catalog/ y /api/local/products/. El prototipo carga su catálogo de demostración desde el frontend. |
| Python | Entorno virtual independiente, Python 3.12 (3.12.16 en la comprobación). requirements-lab.txt fija Django, sus dependencias, validadores y datos de zona horaria. |
| Estado local | scripts/lab.py genera .env con una clave aleatoria, migra .foodplease/sp01.sqlite3 y dirige archivos de medios a .foodplease/media. No se importan la base anterior ni usuarios reales. |
| Datos | La semilla lee docs/arquitectura/paquetes/VS01/datos.json y crea locales 1 y 2, dos encargados, un cliente y productos 41 y 42. Las cuentas se crean sin contraseña utilizable. Las pruebas Django preparan sus propias cuentas en una base temporal. |
| Asistencia frontend | Modern Web Guidance se conserva en .agents/skills/modern-web-guidance. La consulta de guías externas es opcional durante el preflight. Se incluye la licencia de origen. |

## Instalación en VS Code con PowerShell

Si se parte del paquete descargado, guardarlo en Descargas y crear una carpeta nueva. La rama incluye el historial de arquitectura y el código del prototipo.

~~~powershell
cd "C:\Proyectos Python"
git clone "$HOME\Downloads\FoodPlease_Capitulo12.bundle" FoodPlease_Cap12
cd FoodPlease_Cap12
code .
~~~

Desde la raíz de esa copia, ejecutar una vez. Se puede seleccionar .venv como intérprete en VS Code. Las órdenes usan explícitamente su ejecutable.

~~~powershell
node --version
npm.cmd --version
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-lab.txt
.\.venv\Scripts\python.exe -m pip check
npm.cmd ci
npm.cmd run build
.\.venv\Scripts\python.exe scripts/lab.py init
.\.venv\Scripts\python.exe scripts/lab.py seed
~~~

En sesiones siguientes se reutilizan .env y la base. La semilla rechaza una base que ya contiene usuarios, locales o productos. Para restaurar los datos iniciales, detener los servidores, mover .foodplease a una carpeta de respaldo fuera del repositorio y repetir init y seed. Conservar .env si se desea la misma clave local. Para reconstruir las compilaciones, repetir npm.cmd run build.

## Arranque y comprobación

Abrir cuatro terminales en la raíz de la copia y ejecutar una orden por terminal. Los procesos se detienen con Ctrl+C.

| Servicio | Orden PowerShell | Dirección |
|---|---|---|
| API experimental | `.\.venv\Scripts\python.exe scripts/lab.py serve` | http://127.0.0.1:8000/api/catalog/ |
| Presentación móvil de clientes | `npm.cmd run preview:mobile` | http://127.0.0.1:5173/ |
| Web de clientes | `npm.cmd run preview:web` | http://127.0.0.1:5174/ |
| Panel de locales | `npm.cmd run preview:locales` | http://127.0.0.1:5175/ |

En una quinta terminal, con la semilla inicial, ejecutar:

~~~powershell
.\.venv\Scripts\python.exe scripts/preflight_http.py
.\.venv\Scripts\python.exe scripts/lab.py check
.\.venv\Scripts\python.exe scripts/lab.py test
.\.venv\Scripts\python.exe docs/arquitectura/contratos/verificar_ejemplos.py
.\.venv\Scripts\python.exe docs/arquitectura/paquetes/VS01/verificar.py
~~~

El primer comando solicita realmente las cuatro direcciones, descarga HTML, CSS y JS, compara los tres bundles de JavaScript y lee los dos productos desde la API. Si cambió un precio tras realizar pruebas, fallará la comparación contra la semilla. Se debe revisar el dato o usar un laboratorio recién restaurado. Para diagnosticar un puerto ocupado, cerrar la instancia anterior antes de repetir. El ejecutor supone el modo preview con los puertos de la tabla.

## Acceso efectivo y contexto de IAG

El servidor de desarrollo y las tres vistas se enlazan a loopback. La instalación requiere acceso a los registros npm y Python. El navegador puede solicitar las imágenes y fuentes externas del mockup. Las comprobaciones HTTP locales ejercitan los recursos del proyecto. Evitar datos personales y credenciales Cloud en la semilla y en los registros. .env, archivos SQLite, medios de laboratorio, entorno virtual, dependencias y compilaciones quedan excluidos de Git. .env.example conserva solo las claves de configuración. No colocar secretos en variables VITE_ que se entregan al navegador.

El proceso local hereda los permisos de la cuenta del sistema. La documentación y .gitignore orientan al agente y evitan inclusiones accidentales, pero no constituyen una barrera de acceso. Usar una copia y base exclusivas de prueba, sin credenciales de producción. La publicación y el aprovisionamiento Cloud son decisiones separadas.

| Bloque | Contexto mínimo y situación para capítulo 13 |
|---|---|
| BC01 · Identidad | Contratos_MVP.md, paquete VS01 y autenticación experimental en apps/menu/api.py. Se puede preparar y probar el contrato. La identidad v1 compartida queda condicionada a decidir transporte, cierre y revocación en navegador y dispositivo híbrido. La cookie con CSRF fue ensayada para el panel. |
| BC02 · Gestión del menú | Entrada de edición del capítulo 10, escenarios V05–V12, modelos y control de propiedad de SP01. Se puede preparar validación y filtrado por local con cuentas de prueba. El recorrido privado desplegado requiere BC01 y decidir el mecanismo controlado de fallo para V11. |
| BC03 · Lectura de catálogo | Contrato de lectura, esquemas, V04 y V13–V15, fixtures y entradas móvil/web. Puede iniciarse la implementación supervisada del GET v1 con filtros y la adaptación de los consumidores. Verificar con dos sesiones y la base real de laboratorio. |

**Modalidad asistida.** Entregar al asistente únicamente la ficha del bloque, el contrato, los escenarios citados y los archivos pertinentes. Solicitar un diff revisable y el resultado esperado de las pruebas. El autor revisa y aplica el cambio.

**Modalidad agencial supervisada.** Usar una rama del baseline, limitar escrituras al bloque y sus pruebas y ejecutar los verificadores de los capítulos 10 y 11 antes y después del cambio. Registrar revisión, comandos, resultados reales y archivos modificados. Si el comportamiento requiere cambiar permisos o la API, registrar la discrepancia para decisión del autor. Revisión individual del autor pendiente.

## Informe de preflight

| Comprobación ejecutada en Linux | Resultado |
|---|---|
| Instalación en entorno virtual vacío y pip check | Dependencias instaladas; comprobación sin incompatibilidades. |
| npm ci y npm run build | TypeScript y tres compilaciones Vite completadas. |
| Migraciones, semilla y django check | Base nueva, tres cuentas ficticias, dos locales y dos productos; comprobación del framework sin incidencias. |
| Pruebas Django del spike | 18 aprobadas sobre la base temporal de pruebas. |
| Verificadores documentales | 12 ejemplos y 17 escenarios aceptados. |
| Cuatro servicios simultáneos | HTTP correcto en los tres puertos Vite con recursos de cada interfaz; catálogo del puerto 8000 con 41 a $4.500 y 42 a $6.200 en sus locales correspondientes. |
| Protección frente a inclusiones accidentales | git check-ignore reconoció .env, la base y el entorno virtual. Se fijó LF para las fuentes textuales cuyas huellas comprueba el manifiesto de VS01. |

**Límites.** No se ejecutó PowerShell en Windows ni una interacción visual en un dispositivo. El frontend de demostración y el spike funcionan por separado. El contrato /api/v1/, la sesión híbrida, el CRUD integrado y la compra siguen pendientes. Un HTTP 200 del catálogo experimental solo acredita que el proceso y su almacenamiento responden. Se mantiene pendiente el despliegue Cloud de la entrega 7.

**Transferencia.** El capítulo 13 puede comenzar con BC03: implementar la lectura v1 sobre el catálogo ficticio, contrastar listas y precios con el esquema pactado y conservar evidencia de la consulta. Después se enlazan permisos y edición de BC01–BC02 para demostrar que un precio escrito desde el panel se vuelve a leer desde ambos canales.
