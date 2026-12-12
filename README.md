# FoodPlease · Entrega 7

Para ejecutar la versión actual con las dos cuentas de prueba y el editor de precios, sigue [la guía del panel](docs/entorno/Capitulo13_panel.md).

La primera versión del capítulo 13 conecta el catálogo de clientes con Django. Para iniciar la API y las vistas móvil y web, sigue [la guía del capítulo 13](docs/entorno/Capitulo13.md).

## Antecedentes de la entrega 6

Prototipo académico de vistas y navegación para APTC106, semana 9. Conserva las interfaces React/Tailwind del mockup y genera tres salidas independientes. Esta versión no es el MVP integrado.

## Ejecutar en Windows, macOS o Linux

Instala Node.js 22.12 o superior y abre esta carpeta en VS Code. Desde una terminal:

```bash
npm ci
```

Elige la interfaz que quieras revisar. Para abrir varias, usa una terminal por comando:

| Interfaz | Comando | Dirección |
| --- | --- | --- |
| Clientes, presentación móvil | `npm run dev:mobile` | http://localhost:5173 |
| Clientes, presentación web | `npm run dev:web` | http://localhost:5174 |
| Panel web para locales | `npm run dev:locales` | http://localhost:5175 |

Abre la dirección correspondiente en el navegador. Detén cada proceso con Ctrl+C. En esta rama, las vistas de clientes requieren el backend Django en el puerto 8000. Las fotografías de Unsplash y la fuente de Google requieren conexión; hay imágenes de reserva y fuente del sistema.

La interfaz móvil es un prototipo web con presentación de teléfono. Este paquete no genera APK, aplicación nativa ni instalador. Web y móvil comparten pantallas y comportamiento de demostración.

## Recorrer las vistas

- Clientes: Inicio → restaurante → producto → carrito → confirmación → seguimiento simulado. También Explorar y Perfil → acceso/registro/recuperación.
- Locales: abre «Probar con un local de demostración», selecciona un local y pulsa «Entrar a mi panel». Prueba filtros, «Nuevo producto», edición y confirmación de eliminación; después cierra sesión.
- El panel muestra confirmaciones de prueba y conserva sus productos. No realiza escrituras, cambios de disponibilidad ni eliminaciones reales.
- No hay enlaces entre la experiencia de clientes y el panel. Cada interfaz se inicia desde su propia dirección.

Consulta [el protocolo de navegación](docs/NAVEGACION.md) para el recorrido completo y las evidencias pendientes.

## Qué está implementado en esta entrega

Vistas, navegación, filtros y estado demostrativo del mockup. El cliente ya incluía simulaciones de carrito, acceso, pedido, pago y seguimiento; se conservaron para poder recorrer esas pantallas. Algunos estados de cliente se guardan en localStorage del navegador y del puerto utilizado. No equivalen a cuentas, pedidos ni pagos reales.

El acceso a locales solo cambia la vista y el local ilustrativo en memoria. Acepta datos ficticios; no comprueba identidad. La separación visual y las compilaciones independientes no constituyen control de acceso: roles y propiedad del local se implementarán en el servidor en una etapa posterior.

La integración futura conservará React/Tailwind y utilizará Django mediante una API compartida. El catálogo de este prototipo es una fixture estática; no se sincroniza entre interfaces.

## Verificar y compilar

```bash
npm run check
npm run build
```

Se generan `dist/mobile`, `dist/web` y `dist/locales`. Cada directorio puede alojarse independientemente. Para revisar las compilaciones localmente:

```bash
npm run preview:mobile
npm run preview:web
npm run preview:locales
```

Ejecuta cada preview en una terminal diferente. Las direcciones son las mismas de la tabla. La compilación no publica nada en Internet.

## Organización

- `src/components`: interfaces derivadas del mockup.
- `src/entries`: entrada independiente de móvil, web y locales.
- `src/data`: tipos, catálogo ficticio y confirmaciones de demostración.
- `docs`: alcance, recorridos, comprobaciones y guía de publicación.
- `scripts/build.mjs`: compilación de las tres interfaces.

## Publicar en GitHub

Sigue [PUBLICACION_GITHUB.md](docs/PUBLICACION_GITHUB.md). Al preparar este paquete no se publicó un repositorio ni se generó una URL pública. No es necesario crear un alojamiento web para ejecutar el código descargado.

## Procedencia

Las vistas provienen de `FoodPlease.zip`, archivo exportado desde Figma Make. Los cuatro productos ilustrativos y sus referencias fotográficas se recuperaron de la versión previa del mismo mockup; las direcciones, horarios y distancias de esta copia son ficticios. Se conserva la referencia de diseño en [Figma Make](https://www.figma.com/make/zKua7qp6w0HeS2RmiKXvyl/Food-Delivery-App).

La exportación administrada de Figma queda intacta. Este proyecto es una adaptación independiente para ejecutar y entregar el prototipo. No incluye los servicios privados ni la configuración administrada de Figma/Payload. No se añadió una licencia de redistribución.

## Entorno de integración

[Capítulo 12: instalación en VS Code, inicio y preflight](docs/entorno/Capitulo12.md).
