# Capítulo 13 · Primera integración de BC03

Las entradas móvil y web consultan el catálogo público de Django al abrirse o recargarse. Vite dirige las peticiones de ambos canales hacia el mismo servidor local. Cada interfaz solicita los locales y después el menú disponible de cada uno. La búsqueda y el filtro de categoría actúan sobre los resultados cargados. El contrato entrega el identificador de categoría, por lo que el selector muestra, por ejemplo, «Categoría 3». Cuando el servicio falla, se ofrece volver a intentar la lectura.

## Ejecutar en Windows

Descargar el bundle. Desde PowerShell, en la carpeta donde se quiera crear la copia, ejecutar:

~~~powershell
git clone "$HOME\Downloads\FoodPlease_Capitulo13.bundle" FoodPlease_Cap13
cd FoodPlease_Cap13
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-lab.txt
npm.cmd ci
npm.cmd run build
.\.venv\Scripts\python.exe scripts/lab.py init
.\.venv\Scripts\python.exe scripts/lab.py seed
~~~

La semilla se ejecuta una vez sobre la base vacía. Abrir tres terminales en FoodPlease_Cap13.

| Terminal | Comando | Dirección |
|---|---|---|
| Django | `.\.venv\Scripts\python.exe scripts/lab.py serve` | http://127.0.0.1:8000/api/v1/locales/ |
| Móvil | `npm.cmd run preview:mobile` | http://127.0.0.1:5173 |
| Web | `npm.cmd run preview:web` | http://127.0.0.1:5174 |

## Evidencia de la ejecución

- Pasaron 20 pruebas Django. Las de BC03 compararon las respuestas con el esquema y los ejemplos V04, V13, V14 y V15. También comprobaron productos pausados, filtros sin coincidencias, identificadores inválidos, local inexistente y rechazo de escritura.
- Compilaron las tres entradas. Una comprobación HTTP pasó por ambos servidores de previsualización y renderizó el componente React en las dos presentaciones. Se verificaron Local A, Hamburguesa a $4.500 y Local B, Ensalada a $6.200. Después de actualizar el producto 41 a $4.900 directamente en SQLite, ambos renderizados mostraron el nuevo precio. El producto 42 conservó su precio. Al terminar se restauraron los $4.500.
- El lector rechazó una respuesta 503 simulada. Para verificar el reintento manualmente, detener Django, recargar la vista, comprobar el mensaje, iniciar Django y pulsar Reintentar. La interacción con ese botón queda pendiente de comprobación en navegador.

## Siguiente incremento

Integrar BC01 y BC02 para que el encargado A pueda editar el precio mediante el panel. Verificar la denegación para B y repetir la lectura desde dos sesiones de clientes. Este recorrido verifica la oferta del catálogo. La conservación del precio confirmado corresponde al incremento de pedidos.
