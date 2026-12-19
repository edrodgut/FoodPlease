# Arquitectura

```mermaid
flowchart LR
    Web[Web] --> API[API Django]
    Mobile[Móvil en navegador] --> API
    Android[Android con Capacitor] --> API
    Panel[Panel de locales] --> API
    API --> DB[(SQLite)]
```


| Componente | Responsabilidad | Ubicación |
|---|---|---|
| Clientes web y móvil | Consultar locales y productos disponibles, gestionar un carrito de un solo local, confirmar la compra y consultar pedidos propios. | [Entradas de React](../frontend/src/entries) |
| Panel de locales | Crear productos, editar precios, pausar o reactivar la oferta y consultar los pedidos recibidos por el local autenticado. | [LocalPanel.tsx](../frontend/src/components/LocalPanel.tsx) |
| API y persistencia | Autenticar sesiones, aplicar permisos por titular y local, validar la oferta y registrar cabecera y líneas de pedido en una transacción. | [Aplicación Django](../backend/apps/menu) |
| Cliente Android | Empaquetar la interfaz móvil con Capacitor y conectarla al backend por HTTPS. | [Proyecto Android](../android) |

React, TypeScript y Tailwind CSS implementan las interfaces. Vite genera tres compilaciones independientes en `frontend/dist/web`, `frontend/dist/mobile` y `frontend/dist/locales`. Django utiliza SQLite para el catálogo y los pedidos. Los importes son enteros en pesos chilenos (CLP). La confirmación del pedido no genera cobros.

## Ciclo de un pedido

1. Los clientes consultan la oferta pública. El panel usa la sesión del encargado para determinar el local que puede modificar.
2. El cliente envía productos, cantidades y precios vistos junto con una clave de idempotencia. El servidor comprueba disponibilidad y precio antes de registrar el pedido.
3. La transacción guarda cabecera y líneas con los precios aceptados. Un reintento con la misma clave y contenido recupera el resultado original.

Consulta el [contrato HTTP](API.md) y la [implementación de pedidos](../backend/apps/menu/pedidos.py).
