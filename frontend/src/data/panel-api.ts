import { apiUrl } from './api-url'
export type Session = { usuario_id: number; rol: 'cliente' | 'encargado'; local_id: number | null }
export type ProductRow = { id: number; nombre: string; categoria_id: number; local_id: number; precio: number; disponible: boolean }

export class PanelError extends Error {
  constructor(readonly status: number, message: string, readonly problem: {codigo?: string; lineas_actuales?: {producto_id:number; precio_unitario:number}[]} = {}) { super(message) }
}

export async function panelRequest<T>(path: string, method = 'GET', data?: unknown, key?: string): Promise<T> {
  const headers = new Headers()
  if (method !== 'GET') {
    const token = await panelRequest<{ csrfToken: string }>('csrf/')
    headers.set('X-CSRFToken', token.csrfToken)
  }
  if (key) headers.set('Idempotency-Key', key)
  if (data !== undefined) headers.set('Content-Type', 'application/json')
  const response = await fetch(apiUrl(path), {
    method, headers, credentials: 'same-origin', cache: 'no-store', body: JSON.stringify(data)
  })
  if (!response.ok) {
    const problem = await response.json().catch(() => ({}))
    throw new PanelError(response.status, problem.mensaje || 'No se pudo completar la solicitud.', problem)
  }
  return response.status === 204 ? undefined as T : response.json()
}
