# Capítulo 15 · Pausa y reactivación de la oferta

El 12 de diciembre de 2026 se ejecutó el recorrido en Chromium 158 con los tres servidores de previsualización y Django sobre una base SQLite nueva, cargada con los datos de VS01. La hamburguesa empezó a $4.500. El encargado A realizó los cambios desde el panel. Las vistas de clientes web (1440 × 900) y móvil (390 × 844) se abrieron en contextos independientes y se recargaron después de cada escritura.

| Paso | Panel del Local A | Catálogo web y móvil |
|---|---|---|
| Inicio | Hamburguesa disponible a $4.500 | Hamburguesa $4.500 y ensalada del Local B $6.200 |
| Pulsar Pausar, recargar el panel y seleccionar Pausados | Hamburguesa pausada a $4.500, con opción de reactivación | Solo aparece la ensalada a $6.200 |
| Pulsar Reactivar y recargar | Hamburguesa disponible a $4.500 | La hamburguesa vuelve a $4.500 y la ensalada conserva su precio |

**Capturas de la pausa:** [panel](panel-pausado.png), [web](web-pausado.png), [móvil](movil-pausado.png).

**Capturas de la reactivación:** [panel](panel-reactivado.png), [web](web-reactivado.png), [móvil](movil-reactivado.png).

Ambas escrituras devolvieron HTTP 200. Cada solicitud PATCH a /api/v1/panel/productos/41/ envía el valor booleano deseado de disponible. La API limita la actualización al local de la cuenta y devuelve el producto guardado. Se aprobaron 26 pruebas Django, incluidas la repetición de la misma instrucción, la conservación del precio y el rechazo de una edición de A solicitada por B.

Para reproducirlo, iniciar el entorno según la [guía del panel](../../docs/entorno/Capitulo13_panel.md) usando esta revisión del proyecto y seguir la tabla desde la cuenta del Local A. La vista móvil probada corresponde al navegador con ancho de teléfono. El siguiente avance previsto es crear un producto desde el panel y eliminar un producto de prueba sin pedidos.
