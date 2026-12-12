import MenuCreate from './MenuCreate'
import OrderHistory from './OrderHistory'
'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Image } from './Image'
import { panelRequest, PanelError, type Session, type ProductRow } from '../data/panel-api'

type Product = ProductRow
const errorMessage = (error: unknown) => error instanceof Error && !(error instanceof TypeError) ? error.message : 'No hay conexión. Vuelve a intentarlo.'
const money = (n: number) => new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(n)
const focus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#af4429] focus-visible:ring-offset-2'
const primary = `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#b8482b] px-5 text-sm font-semibold text-white hover:bg-[#9e3820] disabled:cursor-wait disabled:bg-stone-500 ${focus}`
const secondary = `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#deded5] bg-white px-4 text-sm font-semibold hover:bg-stone-50 ${focus}`
const input = `min-h-12 w-full rounded-xl border border-[#d8dbd1] bg-white px-4 text-base ${focus}`
function Symbol({ name, className = '' }: { name: string; className?: string }) {
  const paths: Record<string, string> = {
    menu: 'M4 5h16M4 12h16M4 19h16', store: 'M3 10h18L19 3H5l-2 7Zm2 0v11h14V10M9 21v-7h6v7',
    search: 'm21 21-5-5M19 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0', plus: 'M12 5v14M5 12h14',
    edit: 'm16 3 5 5-12 12-6 1 1-6L16 3ZM13 6l5 5', trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    arrow: 'M5 12h14m-6-6 6 6-6 6', external: 'M14 3h7v7m0-7L10 14M10 3H3v18h18v-7',
    check: 'm5 12 4 4L19 6', close: 'm6 6 12 12M6 18 18 6', logout: 'M9 3H3v18h6m5-15 6 6-6 6M8 12h12',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z', clock: 'M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 shrink-0 ${className}`}><path d={paths[name] || paths.store} /></svg>
}
function ProductImage({ src, name, className = '' }: { src: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  return <div className={`relative shrink-0 overflow-hidden rounded-xl bg-[#f1f0e8] ${className}`}>{src && !failed ? <Image src={src} alt={name} fill sizes="(min-width: 800px) 96px, 80px" className="object-cover" onError={() => setFailed(true)} /> : <div className="flex h-full min-h-16 items-center justify-center text-stone-600"><Symbol name="store" className="h-8 w-8" /></div>}</div>
}
export default function LocalPanel() {
  const [userName, setUserName] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [price, setPrice] = useState('')
  const [saveError, setSaveError] = useState('')
  const [pending, setPending] = useState(false)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('name')
  const [dialog, setDialog] = useState<'editor' | null>(null)
  const [selected, setSelected] = useState<Product | null>(null)
  const [notice, setNotice] = useState<{ok: boolean; message: string} | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginBusy, setLoginBusy] = useState(true)
  const [loginError, setLoginError] = useState('')
  const modal = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (dialog) modal.current?.showModal(); else modal.current?.close() }, [dialog])
  async function loadPanel(identity: Session) {
    if (identity.rol !== 'encargado') throw new Error('Esta cuenta no tiene un local asignado.')
    const [rows, locales] = await Promise.all([
      panelRequest<Product[]>('panel/productos/'),
      panelRequest<{id: number; nombre: string}[]>('locales/')
    ])
    setProducts(rows)
    setUserName(locales.find(local => local.id === identity.local_id)?.nombre || 'Local ' + identity.local_id)
  }
  useEffect(() => {
    panelRequest<Session>('sesion/').then(loadPanel).catch(error => {
      if (!(error instanceof PanelError && error.status === 401)) setLoginError(errorMessage(error))
    }).finally(() => setLoginBusy(false))
  }, [])
  async function session(method: 'POST' | 'DELETE', e?: FormEvent) {
    e?.preventDefault()
    setLoginBusy(true)
    setLoginError('')
    try {
      if (method === 'DELETE') {
        await panelRequest('sesion/', method)
        setUserName('')
        setProducts([])
        setQuery('')
        setCategory('all')
        setStatus('all')
      } else {
        const identity = await panelRequest<Session>('sesion/', method, { correo: email, contrasena: password })
        await loadPanel(identity)
      }
      setPassword('')
      setNotice(null)
    } catch (error) { setLoginError(errorMessage(error)) }
    finally { setLoginBusy(false) }
  }
  function edit(product: Product) {
    setSelected(product)
    setPrice(String(product.precio))
    setSaveError('')
    setNotice(null)
    setDialog('editor')
  }
  async function updateProduct(id: number, change: { precio: number } | { disponible: boolean }) {
    const row = await panelRequest<Product>('panel/productos/' + id + '/', 'PATCH', change)
    setProducts(current => current.map(product => product.id === row.id ? row : product))
    return row
  }
  async function changeAvailability(product: Product) {
    if (pending || loginBusy) return
    setPending(true)
    setNotice(null)
    try {
      const row = await updateProduct(product.id, { disponible: !product.disponible })
      setNotice({ ok: true, message: row.nombre + (row.disponible ? ' vuelve al catálogo.' : ' quedó en pausa.') })
    } catch (error) { setNotice({ ok: false, message: errorMessage(error) }) }
    finally { setPending(false) }
  }
  async function savePrice(event: FormEvent) {
    event.preventDefault()
    if (!selected || pending) return
    setPending(true)
    setSaveError('')
    try {
      await updateProduct(selected.id, { precio: Number(price) })
      setNotice({ ok: true, message: 'Precio guardado.' })
      setDialog(null)
    } catch (error) { setSaveError(errorMessage(error)) }
    finally { setPending(false) }
  }
  const categories = [...new Set(products.map(p => String(p.categoria_id)))]
  const available = products.filter(p => p.disponible).length
  const filtered = products.filter(p => p.nombre.toLowerCase().includes(query.toLowerCase())
    && (status === 'all' || p.disponible === (status === 'available'))
    && (category === 'all' || String(p.categoria_id) === category))
    .sort((a,b) => sort === 'price' ? a.precio - b.precio : a.nombre.localeCompare(b.nombre, 'es'))
  const brand = <span className="flex items-center gap-3 text-xl font-bold tracking-tight"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b8482b] text-white"><Symbol name="store" /></span><span>Food<span className="text-[#b8482b]">Please</span></span></span>
  if (!userName) return <div className="min-h-screen bg-[#f6f7f2] font-sans text-[#293028]">
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6">{brand}</header>
    <main className="mx-auto grid max-w-6xl gap-8 px-6 py-8 md:grid-cols-2 md:items-center md:gap-16 md:py-16">
      <section><span className="inline-block rounded-full border border-[#dce3d3] bg-[#eaf0e3] px-4 py-2 text-sm font-semibold text-[#435d35]">FOODPLEASE · PARA LOCALES</span><h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight lg:text-5xl">Tu cocina.<br />Tu menú.<br /><span className="text-[#b8482b]">Todo bajo control.</span></h1><p className="mt-6 max-w-md text-base leading-7 text-stone-600">Gestiona tus productos desde un solo lugar. Consulta tus productos y actualiza sus precios.</p><div className="mt-8 space-y-4">{['Un menú actualizado en la app y la web', 'Acceso privado para cada restaurante', 'Desde tu computador, tablet o teléfono'].map(text => <p key={text} className="flex items-center gap-3 text-sm"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e7eddf] text-[#446243]"><Symbol name="check" className="h-4 w-4" /></span>{text}</p>)}</div><p className="mt-10 text-sm text-stone-600">No necesitas instalar ninguna aplicación.</p></section>
      <section className="rounded-3xl border border-[#e2e5da] bg-white p-6 shadow-[0_16px_64px_#24331c08] md:p-8"><span className="text-sm font-semibold text-[#9c3e28]">PANEL DE ADMINISTRACIÓN</span><h2 className="mt-3 text-2xl font-bold">Bienvenido a tu local</h2><p className="mb-8 mt-2 text-sm text-stone-600">Ingresa con la cuenta de encargado de tu local.</p><form onSubmit={e => void session('POST', e)} className="space-y-5">
        {loginError && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{loginError}</p>}
        <label className="block text-sm font-semibold">Correo del administrador<input aria-label="Correo del administrador" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className={`${input} mt-2`} placeholder="admin@tulocal.cl" /></label>
        <label className="block text-sm font-semibold">Contraseña<span className="relative mt-2 block"><input aria-label="Contraseña" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} className={`${input} pr-24`} placeholder="Tu contraseña" /><button type="button" aria-pressed={showPassword} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setShowPassword(!showPassword)} className={`absolute right-2 top-0 min-h-12 rounded-xl px-2 text-sm font-semibold text-[#9c3e28] ${focus}`}>{showPassword ? 'Ocultar' : 'Mostrar'}</button></span></label>
        <button disabled={loginBusy} className={`${primary} w-full`}>{loginBusy ? 'Iniciando sesión…' : 'Entrar a mi panel'}<Symbol name="arrow" /></button>
      </form><p className="mt-6 text-sm leading-6 text-stone-600">¿No tienes acceso? Solicita tu cuenta al equipo de FoodPlease. Cada cuenta tiene su local asignado.</p></section>
    </main><footer className="px-6 py-8 text-center text-sm text-stone-600">FoodPlease para locales · Panel de gestión de precios.</footer>
  </div>
  return <div className="min-h-screen overflow-x-hidden bg-[#f6f7f3] font-sans text-[#293028]">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-[#e3e5dc] bg-white p-6 lg:flex">{brand}<p className="mb-10 mt-2 pl-13 text-xs font-semibold tracking-widest text-stone-600">PARA LOCALES</p><p className="mb-3 text-xs font-semibold tracking-wider text-stone-600">TU ESPACIO</p><a href="#menu" aria-current="page" className={`flex min-h-12 items-center gap-3 rounded-xl bg-[#f9eae1] px-4 text-sm font-semibold text-[#a03e25] ${focus}`}><Symbol name="menu" />Mi menú</a><div className="mt-auto rounded-2xl bg-[#edf1e7] p-4"><Symbol name="store" className="mb-3 h-7 w-7 text-[#48613a]" /><p className="text-sm font-semibold">Tu local, siempre al día.</p><p className="mt-2 text-sm leading-6 text-stone-600">Tus clientes ven los precios actualizados al recargar el catálogo.</p></div><button disabled={loginBusy || pending} onClick={() => void session('DELETE')} className={`mt-5 flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm text-stone-600 ${focus}`}><Symbol name="logout" />Cerrar sesión</button></aside>
    <div className="min-w-0 lg:ml-60"><header className="flex min-h-20 flex-wrap items-center justify-between gap-4 border-b border-[#e3e5dc] bg-white px-5 py-4 md:px-8 lg:px-10"><div className="lg:hidden">{brand}</div><p className="hidden text-sm text-stone-600 lg:block">Tu local <span className="mx-3">/</span><span className="font-medium text-[#293028]">Gestión del menú</span></p><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ecefdf] text-sm font-semibold">{userName[0]}</span><div className="min-w-0"><p className="max-w-44 truncate text-sm font-semibold">{userName}</p><p className="text-xs text-stone-600">Administrador del local</p></div><button disabled={loginBusy || pending} onClick={() => void session('DELETE')} aria-label="Cerrar sesión" className={`${secondary} px-3 lg:hidden`}><Symbol name="logout" /></button></div></header>
      <main id="menu" className="mx-auto max-w-[1440px] space-y-6 p-5 md:space-y-8 md:p-8 lg:p-10">
          <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-medium text-stone-600">Hola, {userName.split(' ')[0]}. Este es tu espacio.</p><h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">El menú de tu local<span className="text-[#b8482b]">.</span></h1><p className="mt-3 text-sm leading-6 text-stone-600">Edita precios y decide qué productos están disponibles.</p></div></div>
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dfe4d6] bg-[#edf1e6] p-5"><div className="flex min-w-0 items-center gap-4"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-[#506743]"><Symbol name="store" className="h-7 w-7" /></span><div className="min-w-0"><h2 className="text-lg font-bold">{userName}</h2><p className="mt-1 text-sm text-stone-600">Catálogo del local</p></div></div></section>
          <MenuCreate onCreated={row => {setProducts(p => [...p,row]);setNotice({ok:true,message:'Producto creado.'})}}/>
          <OrderHistory panel/>
          <section aria-label="Resumen de tu menú" className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[{ label: 'Productos en el menú', value: products.length, icon: 'menu', color: 'bg-[#f6eee7] text-[#9a5b33]' }, { label: 'Disponibles', value: available, icon: 'check', color: 'bg-[#edf2e5] text-[#48643b]' }, { label: 'Pausados', value: products.length - available, icon: 'clock', color: 'bg-[#f9f0de] text-[#896323]' }, { label: 'Categorías', value: categories.length, icon: 'grid', color: 'bg-[#eeedf7] text-[#61547f]' }].map(card => <div key={card.label} className="rounded-2xl border border-[#e2e5db] bg-white p-4 md:p-5"><div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}><Symbol name={card.icon} /></div><p className="text-3xl font-bold">{card.value}</p><p className="mt-2 text-sm text-stone-600">{card.label}</p></div>)}</section>
          {(notice || loginError) && <p role={notice?.ok ? 'status' : 'alert'} className={`rounded-xl border p-4 text-sm leading-6 ${notice?.ok ? 'border-green-200 bg-green-50 text-green-900' : 'border-red-200 bg-red-50 text-red-800'}`}>{notice?.message || loginError}</p>}
          <section className="overflow-hidden rounded-2xl border border-[#e1e4d9] bg-white"><div className="border-b border-[#e8e9e2] p-5 md:p-6"><div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-bold">Tus productos <span className="ml-2 rounded-lg bg-[#f0f1eb] px-2 py-1 text-sm font-medium">{products.length}</span></h2><span className="text-xs text-stone-600">Precios en CLP</span></div><div className="flex flex-col gap-3 xl:flex-row"><label className="relative min-w-0 flex-1"><span className="absolute left-3 top-3.5 text-stone-600"><Symbol name="search" /></span><input aria-label="Buscar productos" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar en tu menú…" className={`${input} pl-11`} /></label><div className="grid grid-cols-2 gap-3"><select aria-label="Filtrar por categoría" value={category} onChange={e => setCategory(e.target.value)} className={`${input} text-sm`}><option value="all">Todas las categorías</option>{categories.map(c => <option key={c} value={c}>Categoría {c}</option>)}</select><select aria-label="Ordenar productos" value={sort} onChange={e => setSort(e.target.value)} className={`${input} text-sm`}><option value="name">Nombre: A–Z</option><option value="price">Menor precio</option></select></div></div><div role="group" aria-label="Filtrar por disponibilidad" className="mt-4 flex flex-wrap gap-2">{[{ value: 'all', label: 'Todos', count: products.length }, { value: 'available', label: 'Disponibles', count: available }, { value: 'paused', label: 'Pausados', count: products.length - available }].map(tab => <button key={tab.value} aria-pressed={status === tab.value} onClick={() => setStatus(tab.value)} className={`min-h-11 rounded-xl px-4 text-sm font-medium ${focus} ${status === tab.value ? 'bg-[#f9eae1] text-[#9f3d25]' : 'text-stone-600 hover:bg-stone-50'}`}>{tab.label} <span className="ml-1 text-xs">{tab.count}</span></button>)}</div></div>
            <div className="hidden grid-cols-[minmax(0,2fr)_minmax(100px,1fr)_100px_120px_110px] gap-4 border-b border-stone-200 bg-[#fafbf8] px-6 py-4 text-xs font-semibold tracking-wide text-stone-600 xl:grid"><span>PRODUCTO</span><span>CATEGORÍA</span><span>PRECIO</span><span>DISPONIBILIDAD</span><span className="text-right">ACCIONES</span></div>
            <div aria-busy={pending} className="divide-y divide-[#e9ebe3]">{filtered.map(product => <article key={product.id} className="grid min-w-0 items-center gap-4 p-5 md:p-6 xl:grid-cols-[minmax(0,2fr)_minmax(100px,1fr)_100px_120px_110px]"><div className="flex min-w-0 items-center gap-4"><ProductImage src="" name={product.nombre} className="h-20 w-20" /><div className="min-w-0"><h3 className="text-base font-semibold">{product.nombre}</h3><p className="mt-1 line-clamp-2 text-sm leading-5 text-stone-600"></p></div></div><span className="w-fit rounded-lg bg-[#f3f4ee] px-3 py-2 text-sm text-stone-600">Categoría {product.categoria_id}</span><span className="text-base font-semibold">{money(product.precio)}</span><div className="flex flex-col items-start gap-1">
              <span>{product.disponible ? 'Disponible' : 'Pausado'}</span>
              <button type="button" disabled={pending || loginBusy}
                aria-label={(product.disponible ? 'Pausar ' : 'Reactivar ') + product.nombre}
                className={secondary} onClick={() => void changeAvailability(product)}>
                {product.disponible ? 'Pausar' : 'Reactivar'}
              </button>
            </div><div className="flex gap-2 xl:justify-end"><button disabled={pending} onClick={() => edit(product)} aria-label={`Editar ${product.nombre}`} className={`${secondary} px-3`}><Symbol name="edit" /><span className="xl:hidden">Editar</span></button><button type="button" disabled={pending} aria-label={'Eliminar ' + product.nombre} onClick={async () => {
                if (!window.confirm('¿Eliminar ' + product.nombre + ' del menú?')) return
                setPending(true)
                try {await panelRequest('panel/productos/' + product.id + '/', 'DELETE');setProducts(rows => rows.filter(p => p.id !== product.id));setNotice({ok:true,message:'Producto eliminado.'})}
                catch(err){setNotice({ok:false,message:errorMessage(err)})} finally {setPending(false)}
              }} className={secondary}>Eliminar</button></div></article>)}</div>
            {!filtered.length && <div className="px-6 py-14 text-center"><Symbol name="menu" className="mx-auto mb-4 h-10 w-10 text-stone-600" /><h3 className="text-lg font-bold">{products.length ? 'No hay productos con estos filtros' : 'Tu próximo gran plato empieza aquí'}</h3><p className="mt-2 text-sm text-stone-600">{products.length ? 'Prueba otra búsqueda o restablece los filtros.' : 'El local todavía no tiene productos registrados.'}</p>{products.length > 0 && <button onClick={() => {setQuery(''); setCategory('all'); setStatus('all')}} className={secondary}>Limpiar filtros</button>}</div>}
            <div className="border-t border-stone-200 px-6 py-4 text-sm text-stone-600">Mostrando {filtered.length} de {products.length} productos</div>
          </section><p className="flex items-center gap-2 text-sm leading-6 text-stone-600"><Symbol name="check" />Tus cambios se guardan en FoodPlease y actualizan el catálogo de clientes.</p>
      </main>
    </div>
    <dialog ref={modal} aria-labelledby="editor-title" onCancel={e => {
      if (pending) e.preventDefault(); else setDialog(null)
    }} className="m-auto w-[min(92vw,30rem)] rounded-3xl bg-white p-6 backdrop:bg-black/40">
      {dialog && selected && <form onSubmit={savePrice} className="space-y-5">
        <h2 id="editor-title" className="text-2xl font-bold">Editar precio de {selected.nombre}</h2>
        <label className="block text-sm font-semibold">Precio en pesos chilenos (CLP)
          <input className={input} type="number" min={100} max={1000000} step={1} required
            value={price} onChange={e => setPrice(e.target.value)} disabled={pending} />
        </label>
        {saveError && <p role="alert" className="text-red-800">{saveError}</p>}
        <div className="flex gap-3">
          <button className={secondary} disabled={pending} type="button" onClick={() => setDialog(null)}>Cancelar</button>
          <button className={primary} disabled={pending}>{pending ? 'Guardando…' : 'Guardar precio'}</button>
        </div>
      </form>}
    </dialog>
  </div>
}
