import { useEffect, useState } from 'react'
import { PanelError, panelRequest } from '../data/panel-api'

export type Line = {producto_id: number; cantidad: number; precio_unitario: number}
export type Order = {id: number; local_id: number; total: number; lineas: Line[]}
type Receipt = Order & {
  eliminado_por?: 'cliente' | 'local'
  eliminado_en?: string
  motivo?: string
  comentario?: string
}
export const clp = (v: number) => '$' + v.toLocaleString('es-CL')
const field = 'mt-1 block w-full rounded-xl border border-stone-300 bg-white p-3 text-sm'

export default function OrderHistory({panel = false}: {panel?: boolean}) {
  const path = panel ? 'panel/pedidos/' : 'pedidos/'
  const [orders, setOrders] = useState<Receipt[]>([])
  const [status, setStatus] = useState('')
  const [refresh, setRefresh] = useState(0)
  const [loading, setLoading] = useState(true)
  const [removed, setRemoved] = useState(false)
  const [selected, setSelected] = useState<number>()
  const [reasons, setReasons] = useState<string[]>([])
  const [reason, setReason] = useState('')
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    panelRequest<Receipt[]>(path + '?incluir_eliminados=1').then(rows => {
      if (active) setOrders(rows)
    }).catch(() => {
      if (active) setStatus('No se pudieron actualizar los pedidos. Vuelve a intentarlo.')
    }).finally(() => { if (active) setLoading(false) })
    if (panel) {
      panelRequest<string[]>('panel/pedidos/motivos/').then(rows => {
        if (active) setReasons(rows)
      }).catch(() => { if (active) setReasons([]) })
    }
    return () => { active = false }
  }, [path, panel, refresh])

  function select(id?: number) {
    setSelected(id)
    setReason('')
    setComment('')
    setError('')
    setStatus('')
  }

  async function remove(id: number) {
    if (busy || loading) return
    setBusy(true)
    setError('')
    try {
      const data = panel ? {motivo: reason, comentario: comment.trim()} : {}
      const result = await panelRequest<Receipt>(path + id + '/', 'DELETE', data)
      setOrders(rows => rows.map(row => row.id === id ? result : row))
      select()
      setStatus('Pedido #' + id + ' eliminado. Puedes consultarlo en Eliminados.')
    } catch (err) {
      if (err instanceof PanelError && err.status === 409) {
        select()
        setStatus(err.message)
        setRefresh(x => x + 1)
      } else {
        setError(err instanceof PanelError ? err.message : 'No se pudo confirmar la eliminación. Actualiza los pedidos.')
      }
    } finally { setBusy(false) }
  }

  const visible = orders.filter(order => Boolean(order.eliminado_en) === removed)
  const blocked = busy || loading || (panel && (!reason || (reason === 'Otro' && !comment.trim())))

  return <section className="min-w-0 space-y-3 rounded-2xl border bg-white p-5">
    <h2 className="text-xl font-bold">{panel ? 'Pedidos recibidos' : 'Mis pedidos'}</h2>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div role="group" aria-label="Estado del pedido" className="flex rounded-xl bg-stone-100 p-1">
        {['Activos', 'Eliminados'].map((label, i) => <button key={label} type="button"
          aria-pressed={removed === Boolean(i)} disabled={busy}
          onClick={() => { select(); setRemoved(Boolean(i)) }}
          className="min-h-10 rounded-lg px-3 text-sm font-semibold aria-pressed:bg-white aria-pressed:text-orange-900 aria-pressed:shadow-sm">
          {label}
        </button>)}
      </div>
      <button type="button" disabled={busy || loading} className="min-h-11 text-sm underline"
        onClick={() => { select(); setRefresh(x => x+1) }}>Actualizar pedidos</button>
    </div>
    <p role="status" className="text-sm text-stone-700">{loading ? 'Cargando pedidos…' : status ||
      (!visible.length && (removed ? 'No hay pedidos eliminados.' : 'No hay pedidos activos.'))}</p>
    {visible.map(order => <details key={order.id} className="rounded-xl border p-3">
      <summary className="cursor-pointer font-semibold">Pedido #{order.id} · {clp(order.total)}</summary>
      <p className="mt-2">Recibido por el local {order.local_id}</p>
      {order.lineas.map(line => <p key={line.producto_id}>Producto #{line.producto_id} · {line.cantidad} × {clp(line.precio_unitario)}</p>)}
      {order.eliminado_en ? <div className="mt-3 rounded-xl bg-stone-100 p-3 text-sm">
        <p className="font-semibold">Eliminado por el {order.eliminado_por} · {new Date(order.eliminado_en).toLocaleString('es-CL')}</p>
        {order.motivo && <p>Motivo: {order.motivo}</p>}
        {order.comentario && <p className="mt-1 whitespace-pre-wrap break-words">{order.comentario}</p>}
      </div> : selected !== order.id ?
        <button type="button" className="mt-2 min-h-11 font-semibold text-red-800 underline" disabled={busy || loading}
          onClick={() => select(order.id)}>Eliminar pedido</button> :
        <form className="mt-3 space-y-3 rounded-xl border border-red-200 bg-red-50 p-4"
          onSubmit={e => { e.preventDefault(); if (!blocked) void remove(order.id) }}>
          <h3 className="font-semibold">¿Eliminar el pedido #{order.id}?</h3>
          <p className="text-sm">Se cancelará para ambas partes y quedará en Eliminados. Esta acción no se puede deshacer.</p>
          {panel && <>
            <label className="block text-sm font-semibold">Motivo de eliminación
              <select required className={field} value={reason} disabled={busy}
                onChange={e => { setReason(e.target.value); setComment(''); setError('') }}>
                <option value="">Selecciona un motivo</option>
                {reasons.map(option => <option key={option}>{option}</option>)}
              </select>
            </label>
            {!reasons.length && <p role="alert">No se cargaron los motivos. Pulsa Actualizar pedidos.</p>}
            {reason === 'Otro' && <label className="block text-sm font-semibold">Comentario para el cliente
              <textarea required rows={3} maxLength={300} disabled={busy} className={field}
                placeholder="Explica el motivo sin incluir datos personales" value={comment}
                onChange={e => setComment(e.target.value)} />
              <span className="block text-right text-xs font-normal">{comment.length}/300</span>
            </label>}
            <p className="text-sm">El cliente podrá consultar el motivo y el comentario.</p>
          </>}
          {error && <p role="alert" className="text-sm text-red-900">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={busy} className="min-h-11 rounded-xl border bg-white px-4" onClick={() => select()}>Volver</button>
            <button type="submit" disabled={blocked} className="min-h-11 rounded-xl bg-red-800 px-4 font-semibold text-white disabled:opacity-50">
              {busy ? 'Eliminando…' : 'Confirmar eliminación'}
            </button>
          </div>
        </form>}
    </details>)}
  </section>
}
