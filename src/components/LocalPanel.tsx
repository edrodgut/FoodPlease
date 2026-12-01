'use client'

import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react'
import { Image } from './Image'
import { saveProduct, type MenuResult } from '../data/demo-actions'
import { catalog } from '../data/catalog'

type Product = { id: string; name: string; description: string; category: string; price: number; available: boolean; image: string; updatedAt: string }
type Place = { name: string; category: string; address: string }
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
function ProductEditor({ product, onClose, onSaved }: { product: Product | null; onClose: () => void; onSaved: (result: MenuResult) => void }) {
  const [result, setResult] = useState<MenuResult | null>(null)
  const [pending, start] = useTransition()
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    start(async () => { try { const response = await saveProduct(form); setResult(response); if (response.ok) onSaved(response) } catch { setResult({ ok: false, message: 'No hay conexión. Conservamos tus datos: vuelve a intentarlo.' }) } })
  }
  return <form onSubmit={submit} className="flex min-h-full flex-col">
    <div className="flex items-start justify-between gap-4 border-b border-stone-200 p-6"><div><p className="text-sm font-semibold text-[#a53f25]">GESTIÓN DEL MENÚ</p><h2 id="editor-title" className="mt-2 text-2xl font-bold">{product ? 'Editar producto' : 'Nuevo producto'}</h2><p className="mt-2 text-sm text-stone-600">Prototipo de navegación: el guardado muestra una confirmación de prueba.</p></div><button type="button" disabled={pending} onClick={onClose} aria-label="Cerrar editor" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-stone-200 ${focus}`}><Symbol name="close" /></button></div>
    <div className="space-y-5 p-6">
      <input type="hidden" name="id" value={product?.id || ''} />
      {result && !result.ok && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm leading-6 text-red-800">{result.message}</p>}
      {([{ name: 'name', label: 'Nombre del producto', placeholder: 'Ej. Hamburguesa doble', value: product?.name || '', type: 'text' },
        { name: 'category', label: 'Categoría', placeholder: 'Ej. Hamburguesas', value: product?.category || '', type: 'text' },
        { name: 'price', label: 'Precio en pesos chilenos (CLP)', placeholder: '8990', value: product?.price ?? '', type: 'number' }] as const).map(field => <div key={field.name}><label htmlFor={`product-${field.name}`} className="mb-2 block text-sm font-semibold">{field.label}</label><input disabled={pending} required id={`product-${field.name}`} name={field.name} type={field.type} defaultValue={field.value} placeholder={field.placeholder} min={field.type === 'number' ? 100 : undefined} max={field.type === 'number' ? 1000000 : undefined} step={field.type === 'number' ? 1 : undefined} maxLength={field.name === 'name' ? 100 : 60} className={input} aria-invalid={!!result?.errors?.[field.name]} aria-describedby={result?.errors?.[field.name] ? `error-${field.name}` : undefined} />{result?.errors?.[field.name] && <p id={`error-${field.name}`} className="mt-2 text-sm text-red-800">{result.errors[field.name]}</p>}</div>)}
      <div><label htmlFor="product-description" className="mb-2 block text-sm font-semibold">Descripción</label><textarea disabled={pending} required minLength={10} maxLength={600} rows={4} id="product-description" name="description" defaultValue={product?.description || ''} placeholder="Cuéntales a tus clientes qué hace especial este plato." className={`${input} py-3`} aria-invalid={!!result?.errors?.description} aria-describedby="description-help" /><p id="description-help" className={`mt-2 text-sm ${result?.errors?.description ? 'text-red-800' : 'text-stone-600'}`}>{result?.errors?.description || 'Entre 10 y 600 caracteres.'}</p></div>
      <div><label htmlFor="product-image" className="mb-2 block text-sm font-semibold">Foto del producto <span className="font-normal text-stone-600">(opcional)</span></label>{product?.image && <ProductImage src={product.image} name={product.name} className="mb-3 h-24 w-32" />}<input disabled={pending} type="file" id="product-image" name="image" accept="image/jpeg,image/png,image/webp" className={`min-h-12 w-full min-w-0 rounded-xl border border-dashed border-stone-300 p-3 text-sm file:mr-2 file:rounded-lg file:border-0 file:bg-[#f6ebe4] file:p-2 file:font-semibold file:text-[#993b25] ${focus}`} aria-describedby="image-help" /><p id="image-help" className={`mt-2 text-sm ${result?.errors?.image ? 'text-red-800' : 'text-stone-600'}`}>{result?.errors?.image || 'JPG, PNG o WebP · Máx. 800 KB. Una foto nueva reemplaza la actual.'}</p></div>
      <label className="flex min-h-16 cursor-pointer items-center gap-3 rounded-xl bg-[#eff3e9] p-4"><input disabled={pending} type="checkbox" name="available" defaultChecked={product?.available ?? true} className={`h-5 w-5 accent-[#446243] ${focus}`} /><span><span className="block text-sm font-semibold">Disponible para pedir</span><span className="mt-1 block text-sm text-stone-600">Visible en el menú de tus clientes.</span></span></label>
    </div>
    <div className="sticky bottom-0 mt-auto flex gap-3 border-t border-stone-200 bg-white p-6"><button type="button" disabled={pending} onClick={onClose} className={`${secondary} flex-1`}>Cancelar</button><button disabled={pending} className={`${primary} flex-1`}>{pending ? 'Guardando…' : 'Guardar producto'}</button></div>
  </form>
}
export default function LocalPanel() {
  const [userName, setUserName] = useState('')
  const [restaurant, setRestaurant] = useState<Place>()
  const [products, setProducts] = useState<Product[]>([])
  const missingRestaurant = false
  async function saveProduct(_form: FormData): Promise<MenuResult> {
    return { ok: true, message: 'Vista de guardado recorrida. Este prototipo no modifica el catálogo.' }
  }
  async function deleteProduct(_id: string): Promise<MenuResult> {
    return { ok: true, message: 'Confirmación recorrida. Este prototipo no elimina productos.' }
  }
  async function toggleProduct(_id: string, _available?: boolean): Promise<MenuResult> {
    return { ok: true, message: 'Cambio de disponibilidad simulado. El catálogo permanece de demostración.' }
  }
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')
  const [category, setCategory] = useState('all')
  const [sort, setSort] = useState('recent')
  const [dialog, setDialog] = useState<'editor' | 'delete' | null>(null)
  const [selected, setSelected] = useState<Product | null>(null)
  const [notice, setNotice] = useState<MenuResult | null>(null)
  const [pending, start] = useTransition()
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loginBusy, setLoginBusy] = useState(false)
  const [loginError, setLoginError] = useState('')
  const modal = useRef<HTMLDialogElement>(null)
  useEffect(() => { if (dialog) modal.current?.showModal(); else modal.current?.close() }, [dialog])
  async function session(method: 'POST' | 'DELETE', e?: FormEvent) {
    e?.preventDefault()
    if (method === 'DELETE') { setUserName(''); setPassword(''); setNotice(null); return }
    setLoginError('')
    const keys = ['burger', 'italy', 'green', 'maki']
    const index = keys.indexOf(email.split('@')[0])
    const place = catalog.restaurants[index < 0 ? 0 : index]
    setRestaurant(place)
    setProducts(catalog.foods.filter(p => p.restaurantId === place.id).map(p => ({ ...p, available: true, updatedAt: '2026-12-01T00:00:00Z' })))
    setUserName('Administrador de prueba'); setPassword(''); setNotice(null)
  }
  function mutate(action: () => Promise<MenuResult>) {
    start(async () => { try { const result = await action(); setNotice(result); if (result.ok) { setDialog(null); void 0 } } catch { setNotice({ ok: false, message: 'No hay conexión. Vuelve a intentarlo.' }) } })
  }
  function edit(product: Product | null) { setSelected(product); setNotice(null); setDialog('editor') }
  const categories = [...new Set(products.map(p => p.category))]
  const available = products.filter(p => p.available).length
  const filtered = products.filter(p => `${p.name} ${p.description}`.toLowerCase().includes(query.toLowerCase()) && (status === 'all' || p.available === (status === 'available')) && (category === 'all' || p.category === category))
    .sort((a, b) => sort === 'price' ? a.price - b.price : sort === 'name' ? a.name.localeCompare(b.name, 'es') : b.updatedAt.localeCompare(a.updatedAt))
  const brand = <span className="flex items-center gap-3 text-xl font-bold tracking-tight"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b8482b] text-white"><Symbol name="store" /></span><span>Food<span className="text-[#b8482b]">Please</span></span></span>
  if (!userName) return <div className="min-h-screen bg-[#f6f7f2] font-sans text-[#293028]">
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-6">{brand}</header>
    <main className="mx-auto grid max-w-6xl gap-8 px-6 py-8 md:grid-cols-2 md:items-center md:gap-16 md:py-16">
      <section><span className="inline-block rounded-full border border-[#dce3d3] bg-[#eaf0e3] px-4 py-2 text-sm font-semibold text-[#435d35]">FOODPLEASE · PARA LOCALES</span><h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight lg:text-5xl">Tu cocina.<br />Tu menú.<br /><span className="text-[#b8482b]">Todo bajo control.</span></h1><p className="mt-6 max-w-md text-base leading-7 text-stone-600">Gestiona tus productos desde un solo lugar. Actualiza precios, agrega novedades y decide qué está disponible para tus clientes.</p><div className="mt-8 space-y-4">{['Un menú actualizado en la app y la web', 'Acceso privado para cada restaurante', 'Desde tu computador, tablet o teléfono'].map(text => <p key={text} className="flex items-center gap-3 text-sm"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e7eddf] text-[#446243]"><Symbol name="check" className="h-4 w-4" /></span>{text}</p>)}</div><p className="mt-10 text-sm text-stone-600">No necesitas instalar ninguna aplicación.</p></section>
      <section className="rounded-3xl border border-[#e2e5da] bg-white p-6 shadow-[0_16px_64px_#24331c08] md:p-8"><span className="text-sm font-semibold text-[#9c3e28]">PANEL DE ADMINISTRACIÓN</span><h2 className="mt-3 text-2xl font-bold">Bienvenido a tu local</h2><p className="mb-8 mt-2 text-sm text-stone-600">Acceso simulado. Usa datos ficticios para recorrer el panel.</p><form onSubmit={e => void session('POST', e)} className="space-y-5">
        {loginError && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{loginError}</p>}
        <label className="block text-sm font-semibold">Correo del administrador<input aria-label="Correo del administrador" type="email" autoComplete="username" required value={email} onChange={e => setEmail(e.target.value)} className={`${input} mt-2`} placeholder="admin@tulocal.cl" /></label>
        <label className="block text-sm font-semibold">Contraseña<span className="relative mt-2 block"><input aria-label="Contraseña" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} className={`${input} pr-24`} placeholder="Tu contraseña" /><button type="button" aria-pressed={showPassword} aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setShowPassword(!showPassword)} className={`absolute right-2 top-0 min-h-12 rounded-xl px-2 text-sm font-semibold text-[#9c3e28] ${focus}`}>{showPassword ? 'Ocultar' : 'Mostrar'}</button></span></label>
        <button disabled={loginBusy} className={`${primary} w-full`}>{loginBusy ? 'Iniciando sesión…' : 'Entrar a mi panel'}<Symbol name="arrow" /></button>
      </form><details className="mt-6 rounded-2xl border border-[#e5e5dc] bg-[#f8f9f5] p-4"><summary className={`min-h-11 cursor-pointer text-sm font-semibold ${focus}`}>Probar con un local de demostración</summary><p className="mt-2 text-sm leading-6 text-stone-600">Selecciones de demostración, sin cuentas reales. No ingreses información privada.</p><div className="mt-3 grid grid-cols-2 gap-2">{[{ key: 'burger', name: 'Burger Theory' }, { key: 'italy', name: 'Little Italy' }, { key: 'green', name: 'Green Kitchen' }, { key: 'maki', name: 'Maki & Co.' }].map(local => <button key={local.key} type="button" onClick={() => { setEmail(`${local.key}@foodplease.demo`); setPassword('FoodPleaseDemo2026!') }} className={`${secondary} px-2 text-sm`}>{local.name}</button>)}</div><p className="mt-3 text-xs leading-5 text-stone-600">Selecciona un local y pulsa «Entrar a mi panel».</p></details><p className="mt-6 text-sm leading-6 text-stone-600">¿No tienes acceso? Solicita tu cuenta al equipo de FoodPlease. Cada cuenta tiene su local asignado.</p></section>
    </main><footer className="px-6 py-8 text-center text-sm text-stone-600">FoodPlease para locales · Prototipo de navegación sin autenticación ni persistencia real.</footer>
  </div>
  return <div className="min-h-screen overflow-x-hidden bg-[#f6f7f3] font-sans text-[#293028]">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-[#e3e5dc] bg-white p-6 lg:flex">{brand}<p className="mb-10 mt-2 pl-13 text-xs font-semibold tracking-widest text-stone-600">PARA LOCALES</p><p className="mb-3 text-xs font-semibold tracking-wider text-stone-600">TU ESPACIO</p><a href="#menu" aria-current="page" className={`flex min-h-12 items-center gap-3 rounded-xl bg-[#f9eae1] px-4 text-sm font-semibold text-[#a03e25] ${focus}`}><Symbol name="menu" />Mi menú</a><div className="mt-auto rounded-2xl bg-[#edf1e7] p-4"><Symbol name="store" className="mb-3 h-7 w-7 text-[#48613a]" /><p className="text-sm font-semibold">Tu local, siempre al día.</p><p className="mt-2 text-sm leading-6 text-stone-600">La integración futura compartirá el menú con la app y la web.</p></div><button disabled={loginBusy} onClick={() => void session('DELETE')} className={`mt-5 flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm text-stone-600 ${focus}`}><Symbol name="logout" />Cerrar sesión</button></aside>
    <div className="min-w-0 lg:ml-60"><header className="flex min-h-20 flex-wrap items-center justify-between gap-4 border-b border-[#e3e5dc] bg-white px-5 py-4 md:px-8 lg:px-10"><div className="lg:hidden">{brand}</div><p className="hidden text-sm text-stone-600 lg:block">Tu local <span className="mx-3">/</span><span className="font-medium text-[#293028]">Gestión del menú</span></p><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ecefdf] text-sm font-semibold">{userName[0]}</span><div className="min-w-0"><p className="max-w-44 truncate text-sm font-semibold">{userName}</p><p className="text-xs text-stone-600">Administrador del local</p></div><button disabled={loginBusy} onClick={() => void session('DELETE')} aria-label="Cerrar sesión" className={`${secondary} px-3 lg:hidden`}><Symbol name="logout" /></button></div></header>
      <main id="menu" className="mx-auto max-w-[1440px] space-y-6 p-5 md:space-y-8 md:p-8 lg:p-10">
        {missingRestaurant ? <div className="rounded-2xl border border-stone-200 bg-white p-8"><h1 className="text-2xl font-bold">Tu local está por llegar</h1><p className="mt-3 text-base text-stone-600">Solicita al equipo de FoodPlease que asigne un restaurante a tu cuenta.</p></div> : <>
          <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-medium text-stone-600">Hola, {userName.split(' ')[0]}. Este es tu espacio.</p><h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">El menú de tu local<span className="text-[#b8482b]">.</span></h1><p className="mt-3 text-sm leading-6 text-stone-600">Agrega, actualiza y organiza lo que tus clientes pueden pedir.</p></div><button onClick={() => edit(null)} className={primary}><Symbol name="plus" />Nuevo producto</button></div>
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#dfe4d6] bg-[#edf1e6] p-5"><div className="flex min-w-0 items-center gap-4"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-[#506743]"><Symbol name="store" className="h-7 w-7" /></span><div className="min-w-0"><h2 className="text-lg font-bold">{restaurant?.name}</h2><p className="mt-1 text-sm text-stone-600">{restaurant?.category} · {restaurant?.address}</p></div></div></section>
          <section aria-label="Resumen de tu menú" className="grid grid-cols-2 gap-3 xl:grid-cols-4">{[{ label: 'Productos en el menú', value: products.length, icon: 'menu', color: 'bg-[#f6eee7] text-[#9a5b33]' }, { label: 'Disponibles', value: available, icon: 'check', color: 'bg-[#edf2e5] text-[#48643b]' }, { label: 'Pausados', value: products.length - available, icon: 'clock', color: 'bg-[#f9f0de] text-[#896323]' }, { label: 'Categorías', value: categories.length, icon: 'grid', color: 'bg-[#eeedf7] text-[#61547f]' }].map(card => <div key={card.label} className="rounded-2xl border border-[#e2e5db] bg-white p-4 md:p-5"><div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${card.color}`}><Symbol name={card.icon} /></div><p className="text-3xl font-bold">{card.value}</p><p className="mt-2 text-sm text-stone-600">{card.label}</p></div>)}</section>
          {(notice || loginError) && <p role={notice?.ok ? 'status' : 'alert'} className={`rounded-xl border p-4 text-sm leading-6 ${notice?.ok ? 'border-green-200 bg-green-50 text-green-900' : 'border-red-200 bg-red-50 text-red-800'}`}>{notice?.message || loginError}</p>}
          <section className="overflow-hidden rounded-2xl border border-[#e1e4d9] bg-white"><div className="border-b border-[#e8e9e2] p-5 md:p-6"><div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-bold">Tus productos <span className="ml-2 rounded-lg bg-[#f0f1eb] px-2 py-1 text-sm font-medium">{products.length}</span></h2><span className="text-xs text-stone-600">Precios en CLP</span></div><div className="flex flex-col gap-3 xl:flex-row"><label className="relative min-w-0 flex-1"><span className="absolute left-3 top-3.5 text-stone-600"><Symbol name="search" /></span><input aria-label="Buscar productos" value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar en tu menú…" className={`${input} pl-11`} /></label><div className="grid grid-cols-2 gap-3"><select aria-label="Filtrar por categoría" value={category} onChange={e => setCategory(e.target.value)} className={`${input} text-sm`}><option value="all">Todas las categorías</option>{categories.map(c => <option key={c}>{c}</option>)}</select><select aria-label="Ordenar productos" value={sort} onChange={e => setSort(e.target.value)} className={`${input} text-sm`}><option value="recent">Más recientes</option><option value="name">Nombre: A–Z</option><option value="price">Menor precio</option></select></div></div><div role="group" aria-label="Filtrar por disponibilidad" className="mt-4 flex flex-wrap gap-2">{[{ value: 'all', label: 'Todos', count: products.length }, { value: 'available', label: 'Disponibles', count: available }, { value: 'paused', label: 'Pausados', count: products.length - available }].map(tab => <button key={tab.value} aria-pressed={status === tab.value} onClick={() => setStatus(tab.value)} className={`min-h-11 rounded-xl px-4 text-sm font-medium ${focus} ${status === tab.value ? 'bg-[#f9eae1] text-[#9f3d25]' : 'text-stone-600 hover:bg-stone-50'}`}>{tab.label} <span className="ml-1 text-xs">{tab.count}</span></button>)}</div></div>
            <div className="hidden grid-cols-[minmax(0,2fr)_minmax(100px,1fr)_100px_120px_110px] gap-4 border-b border-stone-200 bg-[#fafbf8] px-6 py-4 text-xs font-semibold tracking-wide text-stone-600 xl:grid"><span>PRODUCTO</span><span>CATEGORÍA</span><span>PRECIO</span><span>DISPONIBILIDAD</span><span className="text-right">ACCIONES</span></div>
            <div aria-busy={pending} className="divide-y divide-[#e9ebe3]">{filtered.map(product => <article key={product.id} className="grid min-w-0 items-center gap-4 p-5 md:p-6 xl:grid-cols-[minmax(0,2fr)_minmax(100px,1fr)_100px_120px_110px]"><div className="flex min-w-0 items-center gap-4"><ProductImage src={product.image} name={product.name} className="h-20 w-20" /><div className="min-w-0"><h3 className="text-base font-semibold">{product.name}</h3><p className="mt-1 line-clamp-2 text-sm leading-5 text-stone-600">{product.description}</p></div></div><span className="w-fit rounded-lg bg-[#f3f4ee] px-3 py-2 text-sm text-stone-600">{product.category}</span><span className="text-base font-semibold">{money(product.price)}</span><button disabled={pending} onClick={() => mutate(() => toggleProduct(product.id))} aria-pressed={product.available} aria-label={`${product.available ? 'Pausar' : 'Activar'} ${product.name}`} className={`flex min-h-11 w-fit items-center gap-2 rounded-lg px-2 text-sm ${focus}`}><span className={`flex h-6 w-10 items-center rounded-full p-1 ${product.available ? 'justify-end bg-[#506c42]' : 'justify-start bg-stone-500'}`}><span className="h-4 w-4 rounded-full bg-white" /></span>{product.available ? 'Disponible' : 'Pausado'}</button><div className="flex gap-2 xl:justify-end"><button disabled={pending} onClick={() => edit(product)} aria-label={`Editar ${product.name}`} className={`${secondary} px-3`}><Symbol name="edit" /><span className="xl:hidden">Editar</span></button><button disabled={pending} onClick={() => { setSelected(product); setDialog('delete'); setNotice(null) }} aria-label={`Eliminar ${product.name}`} className={`${secondary} px-3 text-[#aa3f28]`}><Symbol name="trash" /><span className="xl:hidden">Eliminar</span></button></div></article>)}</div>
            {!filtered.length && <div className="px-6 py-14 text-center"><Symbol name="menu" className="mx-auto mb-4 h-10 w-10 text-stone-600" /><h3 className="text-lg font-bold">{products.length ? 'No hay productos con estos filtros' : 'Tu próximo gran plato empieza aquí'}</h3><p className="mt-2 text-sm text-stone-600">{products.length ? 'Prueba otra búsqueda o restablece los filtros.' : 'Crea tu primer producto y compártelo con tus clientes.'}</p><button onClick={() => products.length ? (setQuery(''), setCategory('all'), setStatus('all')) : edit(null)} className={`${secondary} mt-5`}>{products.length ? 'Limpiar filtros' : 'Crear primer producto'}</button></div>}
            <div className="border-t border-stone-200 px-6 py-4 text-sm text-stone-600">Mostrando {filtered.length} de {products.length} productos</div>
          </section><p className="flex items-center gap-2 text-sm leading-6 text-stone-600"><Symbol name="check" />Tus cambios se guardan en FoodPlease y actualizan el catálogo de clientes.</p>
        </>}
      </main>
    </div>
    <dialog ref={modal} aria-modal="true" aria-labelledby={dialog === 'delete' ? 'delete-title' : 'editor-title'} onCancel={e => { if (pending) e.preventDefault(); else setDialog(null) }}
      className={`m-auto max-h-[90dvh] w-[calc(100%-32px)] overflow-y-auto rounded-3xl bg-white text-[#293028] shadow-2xl backdrop:bg-[#152110]/40 ${dialog === 'editor' ? 'max-w-lg md:my-0 md:mr-0 md:ml-auto md:h-dvh md:max-h-none md:w-full md:rounded-none' : 'max-w-md'}`}>
      {dialog === 'editor' && <ProductEditor product={selected} onClose={() => setDialog(null)} onSaved={result => { setNotice(result); setDialog(null); void 0 }} />}
      {dialog === 'delete' && <div className="p-6"><span className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-800"><Symbol name="trash" /></span><h2 id="delete-title" className="text-2xl font-bold">¿Eliminar este producto?</h2><p className="mt-3 text-sm leading-6 text-stone-600">«{selected?.name}» dejará de aparecer en tu menú. Esta acción no se puede deshacer. También puedes pausarlo para conservarlo.</p>{notice && !notice.ok && <p role="alert" className="mt-4 text-sm text-red-800">{notice.message}</p>}<div className="mt-6 flex gap-3"><button disabled={pending} onClick={() => setDialog(null)} className={`${secondary} flex-1`}>Conservar</button><button disabled={pending} onClick={() => selected && mutate(() => deleteProduct(selected.id))} className={`${primary} flex-1`}>{pending ? 'Eliminando…' : 'Sí, eliminar'}</button></div></div>}
    </dialog>
  </div>
}
