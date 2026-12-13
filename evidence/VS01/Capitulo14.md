# Capítulo 14 · Edición de un precio y consulta desde dos canales

**Resultado del recorrido VS01.** El encargado del Local A guardó el nuevo precio de la hamburguesa en el panel. Dos sesiones independientes de clientes lo mostraron al recargar. El precio de la ensalada del Local B se mantuvo en $6.200 durante el recorrido.

**Ejecución del 12 de diciembre de 2026.** Revisión de aplicación `fc31b98`, Chromium 158.0.8127.0 automatizado con Playwright, API Django y base SQLite inicializada con la semilla VS01. Se compilaron las tres entradas con Vite y se abrieron en tres contextos separados del navegador. Los puertos fueron 5173 para móvil (390 × 844), 5174 para web (1440 × 900) y 5175 para panel (1280 × 900). Las capturas de clientes muestran las tarjetas de productos recortadas del navegador.

| Acción | Observación | Evidencia |
|---|---|---|
| Abrir el catálogo en ambos canales | Hamburguesa $4.500 y ensalada $6.200 | [Web inicial](web-antes.png) · [Móvil inicial](movil-antes.png) |
| Entrar como A, elegir Editar Hamburguesa, escribir 4900 y pulsar Guardar precio | El editor partió en 4500. Django devolvió HTTP 200 con el precio 4900. El panel mostró «Precio guardado.» y el precio actualizado. | [Editor](panel-edicion.png) · [Panel después de guardar](panel-guardado.png) |
| Recargar web y móvil | La tarjeta de la hamburguesa mostró $4.900 en ambas sesiones y la de la ensalada quedó en $6.200 | [Web final](web-despues.png) · [Móvil final](movil-despues.png) |
| Cerrar la sesión A y entrar como B | El listado del panel B presentó un solo producto, Ensalada a $6.200 | [Panel B](panel-local-b.png) |
| Interrumpir la consulta de locales del navegador móvil y habilitarla nuevamente | La vista mostró el mensaje de error. Al pulsar Reintentar, recuperó la hamburguesa a $4.900. | [Registro de ejecución](ejecucion.json) |

Las 24 pruebas Django también pasaron en esta revisión. La prueba de autorización intenta editar el producto de A con la cuenta B y comprueba el rechazo 404. La revisión visual comprueba el contenido del menú que ve B.

## Reproducción y alcance

Seguir la [guía del panel](../../docs/entorno/Capitulo13_panel.md) desde una copia con la semilla inicial. Usar sesiones independientes para los clientes. Repetir el recorrido manual indicado allí y contrastar las tarjetas con las capturas. Para repetirlo en la misma base, restaurar $4.500 desde la cuenta A.

El resultado acredita la edición y lectura del precio vigente en el entorno local. Siguen pendientes la ejecución híbrida en dispositivo o emulador, el despliegue y los demás recorridos del MVP. El precio histórico del pedido se verificará al implementar la confirmación en INC02.

**Siguiente paso.** En el capítulo 15, completar el control de disponibilidad (VS02). Pausar la hamburguesa desde A, comprobar que desaparece de ambos catálogos mientras permanece en el panel y reactivarla. Comprobar después la baja de un producto de prueba sin pedidos y completar el alta prevista para el menú.
