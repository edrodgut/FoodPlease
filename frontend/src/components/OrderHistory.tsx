import { useEffect, useState } from 'react'
import { panelRequest } from '../data/panel-api'

export type Line = {producto_id: number; cantidad: number; precio_unitario: number}
export type Order = {id: number; local_id: number; total: number; lineas: Line[]}
export const clp = (v: number) => '$' + v.toLocaleString('es-CL')

export default function OrderHistory({panel = false}: {panel?: boolean}) {
  const [orders, setOrders] = useState<Order[]>([])
  const [status, setStatus] = useState('Cargando pedidos…')
  const [refresh, setRefresh] = useState(0)
  useEffect(() => {
    let active = true
    panelRequest<Order[]>(panel ? 'panel/pedidos/' : 'pedidos/').then(rows => {
      if (active) { setOrders(rows); setStatus(rows.length ? '' : 'Todavía no hay pedidos.') }
    }).catch(() => { if (active) setStatus('No se pudieron consultar los pedidos.') })
    return () => { active = false }
  }, [panel, refresh])
  return <section className="space-y-3 rounded-2xl border bg-white p-5">
    <h2 className="text-xl font-bold">{panel ? 'Pedidos recibidos' : 'Mis pedidos'}</h2>
    <button type="button" className="min-h-11 underline" onClick={() => setRefresh(x => x+1)}>Actualizar pedidos</button>
    <p role="status">{status}</p>
    {orders.map(order => <details key={order.id} className="rounded-xl border p-3">
      <summary className="cursor-pointer font-semibold">Pedido #{order.id} · {clp(order.total)}</summary>
      <p>Recibido por el local {order.local_id}</p>
      {order.lineas.map(line => <p key={line.producto_id}>Producto #{line.producto_id} · {line.cantidad} × {clp(line.precio_unitario)}</p>)}
    </details>)}
  </section>
}
