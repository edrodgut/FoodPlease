# Capítulo 13 · Sesión del encargado y edición de precios

La variante del panel de locales de VS01 usa sesiones Django y el editor de precio del producto seleccionado. El servidor determina el local a partir de la cuenta. La escritura acepta solo un precio entero entre 100 y 1.000.000 CLP y devuelve el producto guardado. El panel actualiza su lista con esa respuesta y conserva el valor escrito si falla el guardado. Alta, pausa y eliminación quedan para la ampliación del menú. El prototipo anterior se conserva en el historial.

## Preparación en Windows

Desde PowerShell en la carpeta de proyectos, si el paquete está en Descargas:

~~~powershell
git clone "$HOME\Downloads\FoodPlease_Capitulo13_Panel.bundle" FoodPlease_Cap13_Panel
cd FoodPlease_Cap13_Panel
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-lab.txt
npm.cmd ci
npm.cmd run build
.\.venv\Scripts\python.exe scripts/lab.py init
.\.venv\Scripts\python.exe scripts/lab.py seed
.\.venv\Scripts\python.exe scripts/lab.py cuentas
~~~

La semilla requiere una base vacía. Si ya se dispone de una base del capítulo 13 en esta copia, omitir seed. El comando cuentas pide definir y confirmar contraseñas para a@foodplease.demo y b@foodplease.demo. La escritura de ambas cuentas ocurre en una transacción.

Abrir cuatro terminales en la raíz, una por proceso.

| Proceso | Comando | Dirección |
|---|---|---|
| Django | `.\.venv\Scripts\python.exe scripts/lab.py serve` | http://127.0.0.1:8000 |
| Panel | `npm.cmd run preview:locales` | http://127.0.0.1:5175 |
| Clientes móvil | `npm.cmd run preview:mobile` | http://127.0.0.1:5173 |
| Clientes web | `npm.cmd run preview:web` | http://127.0.0.1:5174 |

## Recorrido para la demostración en navegador

1. Abrir las dos vistas de clientes. Verificar Hamburguesa a $4.500 y Ensalada a $6.200 en la base recién preparada.
2. Abrir el panel, entrar como A, elegir Editar en Hamburguesa, escribir 4900 y pulsar Guardar precio. Comprobar el mensaje y el precio del listado.
3. Recargar las vistas móvil y web. Ambas deben mostrar $4.900 y conservar $6.200 para la ensalada.
4. Cerrar la sesión y entrar como B. Su menú debe mostrar Ensalada. La prueba automatizada también intenta editar directamente el producto 41 desde la sesión B y comprueba el rechazo.
5. Si se desea repetir el recorrido inicial, entrar como A y restaurar 4500.

## Verificaciones ejecutadas

- Compilación de las tres entradas y 24 pruebas Django aprobadas. Se cubrieron credenciales, rol cliente, cierre, protección CSRF, autorización por local, rechazo de precio inválido y error controlado de escritura.
- Comprobación HTTP con Django, SQLite y los tres servidores de previsualización. Se autenticaron dos cuentas con cookies independientes por el puerto 5175. A guardó 4900, B recibió 404 para el mismo producto y los puertos 5173 y 5174 devolvieron 4900 y 6200. Se restauró el precio inicial y se verificó que las sesiones cerradas devolvieron 401.
- Queda pendiente ejecutar la interacción visual y registrar su evidencia para el capítulo 14.
