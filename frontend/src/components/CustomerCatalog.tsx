import localA from '../assets/locales/local-a.webp'
import localB from '../assets/locales/local-b.webp'
import { menuImage } from '../data/menu-images'
import { apiUrl } from '../data/api-url'
import { useEffect, useState } from 'react'
import CustomerApp from './CustomerApp'
import type { Catalog } from '../data/catalog-types'

const restaurantImages = new Map([[1, localA], [2, localB]])

type Local = { id: number; nombre: string }
type Producto = { id: number; local_id: number; categoria_id: number; nombre: string; precio: number }

async function read<T>(path: string, signal: AbortSignal): Promise<T[]> {
  const response = await fetch(apiUrl(path), { signal, cache: 'no-store' })
  if (!response.ok) throw new Error('Catálogo no disponible')
  return response.json()
}

export async function loadCatalog(signal: AbortSignal): Promise<Catalog> {
  const locales = await read<Local>('locales/', signal)
  const menus = await Promise.all(locales.map(async local => {
    const rows = await read<Producto>('productos/?local_id=' + local.id, signal)
    return rows.map(product => ({
      id: String(product.id), restaurantId: String(local.id), shop: local.nombre,
      name: product.nombre, price: product.precio, category: 'Categoría ' + product.categoria_id,
      image: menuImage(product.nombre), description: '', rating: '', time: ''
    }))
  }))
  return {
    restaurants: locales.map(local => ({
      id: String(local.id), name: local.nombre, category: 'Local de comida',
      address: '', distance: '', hours: '', tagline: '', description: '', image: restaurantImages.get(local.id) ?? '', rating: '', time: ''
    })),
    foods: menus.flat()
  }
}

export default function CustomerCatalog({ mobilePreview }: { mobilePreview: boolean }) {
  const [catalog, setCatalog] = useState<Catalog>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    loadCatalog(controller.signal).then(data => {
      if (!controller.signal.aborted) setCatalog(data)
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true)
    })
    return () => controller.abort()
  }, [attempt])

  if (catalog) return <CustomerApp {...catalog} mobilePreview={mobilePreview} />
  return <main className="mx-auto max-w-md space-y-4 p-6">
    <h1 className="text-2xl font-bold">Catálogo de FoodPlease</h1>
    <p role="status">{failed ? 'No pudimos cargar el catálogo.' : 'Cargando locales y productos…'}</p>
    {failed && <button className="min-h-12 rounded-xl bg-orange-800 px-5 text-white" onClick={() => {
      setFailed(false)
      setAttempt(value => value + 1)
    }}>Reintentar</button>}
  </main>
}
