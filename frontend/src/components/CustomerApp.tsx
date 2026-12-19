import CustomerLogin from './CustomerLogin';
import OrderHistory, {type Order} from './OrderHistory';
import {panelRequest, PanelError, type Session} from '../data/panel-api';
'use client';

import { Image } from './Image';
import type { Catalog, RestaurantView, FoodView } from '../data/catalog-types';
import { useEffect, useRef, useState, type FormEvent } from 'react';

type View = 'home' | 'explore' | 'restaurant' | 'detail' | 'cart' | 'checkout' | 'tracking' | 'profile' | 'login' | 'signup';
type Delivery = { id: number; stage: number; updatedAt: number; address: string; shops: string[]; total: number; items: number };
const deliverySteps = [
  { title: 'Preparando tu pedido', detail: 'La cocina está preparando tus productos. Aún no hay repartidor asignado.', minutes: 30 },
  { title: 'Repartidor asignado', detail: 'Diego va hacia el restaurante mientras la cocina termina tu pedido.', minutes: 22 },
  { title: 'Pedido listo para recoger', detail: 'La comida está lista. Diego está recogiendo tu pedido en el local.', minutes: 15 },
  { title: 'Tu pedido va en camino', detail: 'Diego ya recogió tu comida y se dirige a tu dirección.', minutes: 8 },
  { title: '¡Pedido entregado!', detail: 'Tu pedido llegó a destino. ¡Que lo disfrutes!', minutes: 0 },
];
type Restaurant = RestaurantView;
type Food = FoodView;
const emptyFood: Food = { id: '', restaurantId: '', name: 'Menú en preparación', shop: '', category: '', price: 0, image: '', rating: 'Nuevo', time: '20–35', description: '' };
const emptyRestaurant: Restaurant = { id: '', name: 'FoodPlease', category: '', address: '', distance: '', hours: '', tagline: '', description: '', image: '', rating: 'Nuevo', time: '20–35' };
const money = (value: number) => new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(value);
const deliveryFee = 0;
function Icon({ name, className = '' }: { name: string; className?: string }) {
  const paths: Record<string, string> = {
    home: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
    search: 'm21 21-5-5M19 10a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
    cart: 'M3 3h2l3 12h11l3-9H6M10 21h.01M18 21h.01',
    user: 'M20 21v-2a7 7 0 0 0-14 0v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    back: 'm14 5-7 7 7 7', arrow: 'M5 12h14m-5-5 5 5-5 5',
    pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8',
    clock: 'M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
    filter: 'M4 7h16M4 17h16M8 4v6m8 4v6', check: 'm5 12 4 4L19 6',
    bag: 'M5 7h14l2 14H3L5 7Zm3 0V5a4 4 0 0 1 8 0v2',
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={`h-5 w-5 shrink-0 ${name === 'heart' ? 'transition-colors [[aria-pressed=true]_&]:fill-current' : ''} ${className}`} aria-hidden="true"><path d={paths[name] || paths.arrow} /></svg>;
}
function Photo({ food, className = '' }: { food: Pick<Food, 'name' | 'image'>; className?: string }) {
  const [failedImage, setFailedImage] = useState<string>();
  return !food?.image || failedImage === food.image ? <div className={`flex items-center justify-center bg-orange-100 ${className}`}><svg viewBox="0 0 100 60" className="h-20 w-28" role="img" aria-label={food.name}><ellipse cx="50" cy="35" rx="40" ry="20" fill="#ffab66" /><path d="M20 30h60M25 40h50" stroke="#713c24" strokeWidth="8" /></svg></div> : <Image src={food.image} width={800} height={600} loading="eager" alt={food.name} className={`object-cover ${className}`} onError={() => setFailedImage(food.image)} />;
}
function readLocal<T,>(key: string, fallback: T): T { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; } }
const button = 'min-h-12 rounded-2xl bg-[#ed653d] px-5 font-semibold text-white transition hover:bg-[#d54e28] focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2';

type AuthMode = 'login' | 'signup' | 'reset';
type AuthField = 'name' | 'lastName' | 'email' | 'password';
const authFocus = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b64223] focus-visible:ring-offset-2';
const authPrimary = `flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-[#ba4326] px-4 text-base font-semibold text-white transition hover:bg-[#9e351d] disabled:cursor-wait disabled:bg-[#765b53] ${authFocus}`;

export default function App({ restaurants, foods: catalogFoods, mobilePreview = false }: Catalog & { mobilePreview?: boolean }) {
  const [prices, setPrices] = useState<Record<number,number>>({});
  const foods = catalogFoods.map(f => ({...f, price: prices[Number(f.id)] ?? f.price}));
  const [userId, setUserId] = useState(0);
  const [afterLogin, setAfterLogin] = useState<View>('profile');
  const [sending, setSending] = useState(false);
  useEffect(() => { panelRequest<Session>('sesion/').then(s => { if(s.rol === 'cliente') setUserId(s.usuario_id) }).catch(() => {}); }, []);
  const categories = ['Todo', ...new Set(foods.map(item => item.category))].map(name => ({ name, icon: name === 'Todo' ? '✦' : '🍽' }));
  const [view, setView] = useState<View>('home');
  const [category, setCategory] = useState('Todo');
  const [query, setQuery] = useState('');
  const [food, setFood] = useState(foods[0] ?? emptyFood);
  const [restaurant, setRestaurant] = useState<Restaurant>(restaurants[0] ?? emptyRestaurant);
  const [browse, setBrowse] = useState<'restaurants' | 'foods'>('restaurants');
  const [cart, setCart] = useState<Record<string, number>>({});
  useEffect(() => { setCart(readLocal('foodplease-catalog-cart', {})); }, []);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sort, setSort] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');
  const signedIn = Boolean(userId);
  const name = signedIn ? 'Cliente ' + userId : '';
  const [message, setMessage] = useState('');
  const [address, setAddress] = useState('Av. Salvador 450, Providencia, Santiago');
  const count = foods.reduce((sum, item) => sum + (cart[item.id] || 0), 0);
  const subtotal = foods.reduce((a, f) => a + f.price * (cart[f.id] || 0), 0);
  const total = subtotal + (subtotal ? deliveryFee : 0);
  const filtered = foods.filter(f => (category === 'Todo' || f.category === category) && `${f.name} ${f.shop}`.toLowerCase().includes(query.toLowerCase()) && (!onlyFavorites || favorites.includes(f.id))).sort((a, b) => sort ? a.price - b.price : a.id.localeCompare(b.id));
  const matchingRestaurants = restaurants.filter(place => filtered.some(item => item.restaurantId === place.id) || (!onlyFavorites && !foods.some(item => item.restaurantId === place.id) && (category === 'Todo' || place.category === category) && place.name.toLowerCase().includes(query.toLowerCase())))
    .sort((a, b) => sort ? Math.min(...foods.filter(f => f.shop === a.name).map(f => f.price)) - Math.min(...foods.filter(f => f.shop === b.name).map(f => f.price)) : 0);
  const menu = foods.filter(item => item.restaurantId === restaurant.id);
  const restaurantCover = restaurant.image ? restaurant : (menu[0] ?? restaurant);
  function go(next: View) { setView(next); if (next === 'explore') setBrowse('restaurants'); setMessage(''); window.scrollTo({ top: 0 }); }
  function openRestaurant(place: Restaurant) { setRestaurant(place); go('restaurant'); }
  function updateCart(id: string, amount: number) {
    if (sending) return false;
    const item = foods.find(f => f.id === id);
    if (amount > 0 && foods.some(f => cart[f.id] > 0 && f.restaurantId !== item?.restaurantId)) {
      setMessage('Termina o vacía el carrito del otro local antes de continuar.'); return false;
    }
    const next = { ...cart, [id]: Math.max(0, (cart[id] || 0) + amount) };
    setCart(next); try { localStorage.setItem('foodplease-catalog-cart', JSON.stringify(next)); } catch { /* Browser storage may be unavailable. */ }
    return true;
  }
  function openFood(item: Food) { setFood(item); setRestaurant(restaurants.find(place => place.id === item.restaurantId)!); setQuantity(1); setNote(''); go('detail'); }
  function favorite(id: string) { setFavorites(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]); }
  async function placeOrder(e: FormEvent) {
    e.preventDefault();
    if (!count || sending) return;
    if (!userId) { setAfterLogin('checkout'); go('login'); return; }
    const lineas = foods.filter(f => cart[f.id] > 0).map(f => ({producto_id:Number(f.id), cantidad:cart[f.id], precio_visto:f.price}));
    const payload = JSON.stringify({lineas});
    const slot = 'foodplease-intento-' + userId;
    setSending(true);
    try {
      const prior = JSON.parse(sessionStorage.getItem(slot) || 'null');
      const key = prior?.payload === payload ? prior.key : crypto.randomUUID();
      sessionStorage.setItem(slot, JSON.stringify({payload,key}));
      const order = await panelRequest<Order>('pedidos/', 'POST', {lineas}, key);
      sessionStorage.removeItem(slot); localStorage.removeItem('foodplease-catalog-cart'); setCart({});
      go('profile'); setMessage('Pedido #' + order.id + ' confirmado por ' + money(order.total) + '.');
    } catch(err) {
      if (err instanceof PanelError && err.problem.codigo === 'PEDIDO_ELIMINADO') {
        sessionStorage.removeItem(slot);
        setMessage(err.message);
      } else if(err instanceof PanelError && err.problem.lineas_actuales) {
        setPrices(prev => ({...prev, ...Object.fromEntries(err.problem.lineas_actuales!.map(l => [l.producto_id,l.precio_unitario]))}));
        sessionStorage.removeItem(slot); setMessage('El precio cambió. Revisa el nuevo total y confirma nuevamente.');
      } else if (err instanceof PanelError && err.status === 401) {
        setUserId(0); setAfterLogin('checkout'); go('login');
      } else setMessage(err instanceof PanelError ? err.message : 'No se pudo confirmar. Conservamos tu carrito para reintentar.');
    } finally {setSending(false);}
  }
  function FoodCard({ item }: { item: Food }) {
    return <article className="min-w-0 overflow-hidden rounded-[22px] border border-[#edece7] bg-white">
      <div className="relative"><button className="block w-full text-left" onClick={() => openFood(item)} aria-label={`Ver ${item.name}`}><Photo food={item} className="h-36 w-full @[800px]:h-44" /></button>
        <button onClick={() => favorite(item.id)} aria-label={`Guardar ${item.name}`} aria-pressed={favorites.includes(item.id)} className={`absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-full bg-white/95 ${favorites.includes(item.id) ? 'text-[#d74929]' : 'text-[#393c35]'}`}><Icon name="heart" /></button>
        {item.rating && <span className="absolute bottom-2 left-2 rounded-lg bg-white px-2 py-1 text-xs font-semibold">★ {item.rating}</span>}
      </div>
      <div className="p-3"><button onClick={() => openRestaurant(restaurants.find(place => place.id === item.restaurantId)!)} className="min-h-11 text-left text-sm font-medium text-[#a73b23] focus-visible:ring-2 focus-visible:ring-[#b64223]">{item.shop} ↗</button><button onClick={() => openFood(item)} className="min-h-11 text-left text-sm font-semibold leading-5">{item.name}</button><div className="mt-1 flex items-center justify-between"><span className="text-base font-bold">{money(item.price)}</span><button onClick={() => updateCart(item.id, 1)} aria-label={`Añadir ${item.name} al carrito`} className="h-11 w-11 rounded-xl bg-[#fff0e9] text-2xl text-[#bf4828]">+</button></div></div>
    </article>;
  }
  function RestaurantCard({ place }: { place: Restaurant }) {
    const items = foods.filter(item => item.restaurantId === place.id);
    const featured = items[0] ?? { ...emptyFood, name: place.name, image: place.image, rating: place.rating, time: place.time };
    return <button onClick={() => openRestaurant(place)} aria-label={`Ver restaurante ${place.name}`}
      className="block w-full overflow-hidden rounded-3xl border border-[#e7e8df] bg-white text-left transition hover:border-[#bc4b2e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b64223]">
      <div className="relative">
        <Photo food={place.image ? place : featured} className="h-40 w-full @[800px]:h-44 @[1280px]:h-52" />
        <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-2 text-xs font-semibold">{place.image ? 'Foto referencial' : 'Especialidad de la casa'}</span>
      </div>
      <div className="space-y-2 p-4">
        <div className="flex items-center justify-between gap-2"><h3 className="text-lg font-bold">{place.name}</h3>{featured.rating && <span className="shrink-0 rounded-lg bg-[#f0f2e9] px-2 py-1 text-sm font-semibold">★ {featured.rating}</span>}</div>
        <p className="text-sm text-stone-600">{place.category} · {items.length ? 'Desde ' + money(Math.min(...items.map(item => item.price))) : 'Menú pronto'}</p>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-sm">
          {featured.time && <span className="flex items-center gap-2 text-stone-600"><Icon name="clock" className="h-4 w-4" />{featured.time} min</span>}
          <span className="font-semibold text-[#aa3e23]">Ver menú →</span>
        </div>
      </div>
    </button>;
  }
  const auth = view === 'login' || view === 'signup';
  const navigation = [
    { id: 'home', label: 'Inicio', icon: 'home' },
    { id: 'explore', label: 'Explorar', icon: 'search' },
    { id: 'cart', label: 'Carrito', icon: 'cart' },
    { id: 'profile', label: 'Perfil', icon: 'user' },
  ];
  return <div data-mobile-preview={mobilePreview} lang="es" className={`${mobilePreview ? 'mx-auto max-w-[440px]' : ''} @container min-h-screen overflow-x-hidden bg-[#eaece7] font-sans text-[#272c25] selection:bg-orange-200`}>
    {!auth && <aside className="fixed inset-y-0 left-0 z-40 hidden w-56 flex-col border-r border-[#e6e6dd] bg-[#fdfcf9] p-6 @[800px]:flex">
      <button onClick={() => go('home')} data-no-hover aria-label="FoodPlease inicio" className="flex min-h-14 items-center gap-2 text-xl font-bold tracking-tight focus-visible:ring-2 focus-visible:ring-[#b64223]"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f9e5da] text-[#ad4025]"><Icon name="bag" /></span><span>Food<span className="text-[#b64223]">Please</span></span></button>
      <p className="mb-4 mt-2 text-sm text-stone-600">Tus antojos, a domicilio.</p>
      <nav aria-label="Navegación de escritorio" className="space-y-2">{navigation.map(item => {
        const active = view === item.id || (item.id === 'explore' && (view === 'restaurant' || view === 'detail'));
        return <button key={item.id} onClick={() => { setOnlyFavorites(false); go(item.id as View); }} aria-current={active ? 'page' : undefined}
          className={`flex min-h-12 w-full items-center gap-3 rounded-2xl px-4 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-[#b64223] ${active ? 'bg-[#fcece3] text-[#a33d24]' : 'text-stone-600 hover:bg-[#f1f1e9]'}`}><Icon name={item.icon} />{item.label}{item.id === 'cart' && count > 0 && <span className="ml-auto rounded-full bg-[#b64223] px-2 py-1 text-xs text-white">{count}</span>}</button>;
      })}</nav>
      <div className="mt-auto border-t border-stone-200 pt-6"><button onClick={() => go(signedIn ? 'profile' : 'login')} className="flex min-h-12 w-full items-center gap-3 rounded-xl text-left text-sm font-semibold focus-visible:ring-2 focus-visible:ring-[#b64223]"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e9eddf]">{signedIn ? name[0].toUpperCase() : <Icon name="user" />}</span><span className="min-w-0 truncate">{signedIn ? name : 'Iniciar sesión'}</span></button><p className="mt-4 text-xs leading-5 text-stone-600">Santiago, Chile · Precios en CLP</p></div>
    </aside>}
    <div className={`relative mx-auto min-h-screen max-w-[440px] bg-[#fdfcf9] pb-28 shadow-[0_0_100px_#23302012] @[800px]:min-w-0 @[800px]:max-w-none @[800px]:pb-12 @[800px]:shadow-none ${auth ? '@[800px]:px-8' : '@[800px]:ml-56 @[800px]:px-6 @[1024px]:px-10'}`}>
      <div className="flex items-center justify-between px-7 pb-2 pt-5 text-sm font-semibold @[800px]:hidden"><span>9:41</span><div className="flex items-center gap-1.5" aria-label="Cobertura completa, wifi y batería llena"><span className="text-xs">▂▄▆</span><span>◔</span><span className="h-2.5 w-5 rounded-sm border-2 border-current bg-[#272c25]" /></div></div>
      <div className="@[800px]:mx-auto @[800px]:max-w-[1280px]">
      {auth ? <div className="@[800px]:mx-auto @[800px]:grid @[800px]:min-h-screen @[800px]:max-w-5xl @[800px]:grid-cols-2 @[800px]:items-start @[800px]:gap-12 @[800px]:py-12">
        <aside className="sticky top-12 hidden overflow-hidden rounded-[32px] bg-[#e9eddf] p-10 @[800px]:block"><span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#b64223]"><Icon name="bag" className="h-7 w-7" /></span><h2 className="mt-8 text-4xl font-bold leading-tight tracking-tight">Mucho sabor.<br />Poca espera.</h2><p className="mt-4 text-base leading-7 text-[#4a5942]">Tus restaurantes favoritos de Santiago, ahora a un clic de tu puerta.</p><Photo food={foods[0] ?? emptyFood} className="mt-8 h-64 w-full rounded-3xl" /><div className="mt-8 flex items-center gap-2 text-sm font-semibold"><Icon name="check" /> El mismo FoodPlease, donde tú estés.</div></aside>
        <div className="min-w-0 @[800px]:mx-auto @[800px]:w-full @[800px]:max-w-[440px]"><CustomerLogin onBack={() => go('home')} onLogin={id => {setUserId(id);go(afterLogin);setAfterLogin('profile')}} /></div>
      </div> : <>
        {message && <p role="status" className="mx-6 rounded-xl bg-orange-50 p-4">{message}</p>}
        <header className="flex items-center justify-between px-6 pb-5 pt-5 @[800px]:mb-8 @[800px]:border-b @[800px]:border-stone-200 @[800px]:px-0 @[800px]:py-6">
          {view === 'home' || view === 'explore' ? <div><div className="mb-1 flex items-center gap-1 text-xs font-medium tracking-widest text-stone-600"><Icon name="pin" className="h-3.5 w-3.5 text-[#cc512f]" /> ENTREGAR EN</div><button onClick={() => { go('checkout'); }} data-no-hover className="address-link min-h-8 text-sm font-semibold">Casa · {address.split(',')[0]} <span className="ml-1 text-[#c74c2b]">⌄</span></button></div> : <button onClick={() => go(view === 'checkout' ? 'cart' : view === 'detail' ? 'restaurant' : view === 'restaurant' ? 'explore' : 'home')} aria-label="Volver" className="flex h-11 w-11 items-center justify-center rounded-full border border-stone-200"><Icon name="back" /></button>}
          {view !== 'home' && view !== 'explore' && <span className="font-semibold">{({ tracking: 'Sigue tu pedido', restaurant: 'Conoce tu restaurante', detail: 'Para tus antojos', cart: 'Tu carrito', checkout: 'Confirmar pedido', profile: 'Tu espacio' } as Record<string, string>)[view]}</span>}
          <button onClick={() => go('profile')} aria-label="Abrir perfil" className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e7ebde] text-sm font-semibold">{signedIn ? <>{name[0].toUpperCase()}<span className="ml-0.5 h-1.5 w-1.5 rounded-full bg-[#ed653d]" /></> : <Icon name="user" />}</button>
        </header>
        {(view === 'home' || view === 'explore') && <main><div className="mb-4 flex justify-end px-6 @[800px]:hidden"></div>
          <div className="px-6"><div className="flex items-end justify-between"><h1 className="text-[33px] font-bold leading-[1.2] tracking-[-1.2px] @[800px]:text-5xl">{view === 'home' ? <>Mucho sabor.<br />Poca espera<span className="text-[#ed653d]">.</span></> : <>Encuentra tu<br />nuevo favorito<span className="text-[#ed653d]">.</span></>}</h1><span className="mb-1 max-w-28 rounded-full bg-[#f0f0e9] px-3 py-2 text-center text-xs font-medium">FoodPlease · A tu gusto</span></div>
            <div className="mt-6 flex h-13 items-center gap-3 rounded-2xl border border-[#eeede7] bg-[#f3f3ee] px-4"><Icon name="search" className="text-stone-600" /><input aria-label="Buscar comida o restaurantes" value={query} onChange={e => setQuery(e.target.value)} placeholder="¿Qué se te antoja?" className="min-w-0 flex-1 bg-transparent text-sm outline-none" /><button onClick={() => setSort(!sort)} aria-label="Ordenar por menor precio" aria-pressed={sort} className={`flex h-11 w-11 items-center justify-center border-l border-stone-300 ${sort ? 'text-orange-700' : ''}`}><Icon name="filter" /></button></div>
          </div>
          {view === 'home' && !query && <section className="relative mx-6 mt-6 overflow-hidden rounded-[24px] bg-[#e9eddf] p-5 @[800px]:mt-8 @[800px]:min-h-72 @[800px]:p-8">
            <div className="relative z-10 w-3/5"><span className="inline-block rounded-full bg-white/80 px-2.5 py-1 text-xs font-semibold text-[#4e6043]">Hoy te invitamos</span><h2 className="mb-2 mt-3 text-[27px] font-bold leading-tight tracking-tight @[800px]:text-4xl">Come rico.<br />Sonríe más.</h2><p className="text-xs leading-5 text-[#4c5842]">Tu primer pedido llega con<br /><b>envío gratis.</b> ¡Date un gusto!</p><button onClick={() => { setCategory('Todo'); go('explore'); }} data-no-hover className="mt-4 flex min-h-11 items-center gap-3 rounded-xl bg-[#2d422f] px-4 text-sm font-semibold text-white">Ver el menú <Icon name="arrow" className="h-4 w-4" /></button></div>
            <Photo food={foods[0] ?? emptyFood} className="absolute -right-16 top-9 h-48 w-48 rotate-[-15deg] rounded-full border-[7px] border-white/50 shadow-xl @[800px]:-right-8 @[800px]:top-4 @[800px]:h-72 @[800px]:w-72 @[1280px]:right-24 @[1280px]:h-80 @[1280px]:w-80" /><div className="absolute bottom-5 right-3 @[800px]:right-8 rounded-xl bg-[#fffdf6] px-3 py-2 text-xs font-semibold shadow-sm">Fresco. Rápido. Delicioso.</div>
          </section>}
          <section className="mt-7"><div className="flex items-center justify-between px-6"><h2 className="text-lg font-bold tracking-tight">¿Qué te apetece?</h2><button onClick={() => { setCategory('Todo'); setQuery(''); go('explore'); }} data-no-hover className="min-h-11 text-sm font-semibold text-[#b94526]">Ver todo <span className="ml-1">↗</span></button></div><div className="mt-2 flex justify-between gap-2 px-6 @[800px]:justify-start @[800px]:gap-4">{categories.map(c => <button key={c.name} onClick={() => setCategory(c.name)} aria-pressed={category === c.name} className="flex min-w-0 flex-1 flex-col items-center gap-2 text-xs @[800px]:max-w-28 @[800px]:rounded-2xl @[800px]:border @[800px]:border-stone-200 @[800px]:p-3 @[800px]:text-sm"><span className={`flex h-14 w-full max-w-15 items-center justify-center rounded-[19px] text-2xl ${category === c.name ? 'bg-[#ed653d] text-white shadow-md shadow-orange-200' : 'border border-[#ebece5] bg-white'}`}>{c.icon}</span><span className={category === c.name ? 'font-semibold text-[#bd4626]' : 'text-stone-600'}>{c.name === 'Hamburguesas' ? 'Hamburg.' : c.name}</span></button>)}</div></section>
          {view === 'explore' && !onlyFavorites && <div role="tablist" aria-label="Explorar por" className="mx-6 mt-6 flex gap-2 @[800px]:max-w-sm rounded-2xl bg-[#efefe8] p-2">
            {[{ id: 'restaurants', label: 'Restaurantes' }, { id: 'foods', label: 'Platos' }].map(tab => <button key={tab.id}
              role="tab" aria-selected={browse === tab.id} aria-controls="browse-results" id={`tab-${tab.id}`}
              onClick={() => setBrowse(tab.id as 'restaurants' | 'foods')}
              className={`min-h-12 flex-1 rounded-xl px-3 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-[#b64223] ${browse === tab.id ? 'bg-white text-[#a73b23] shadow-sm' : 'text-stone-600'}`}>{tab.label}</button>)}
          </div>}
          {(view === 'home' || (browse === 'restaurants' && !onlyFavorites)) && <section className="mt-8 px-6" id={view === 'explore' ? 'browse-results' : 'restaurant-list'}
            role={view === 'explore' ? 'tabpanel' : undefined} aria-labelledby={view === 'explore' ? 'tab-restaurants' : undefined}>
            <div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="text-xl font-bold tracking-tight">Restaurantes cerca de ti</h2><p className="mt-2 text-sm text-stone-600">{sort ? 'Ordenados por el plato más económico.' : 'Conoce la cocina detrás de cada antojo.'}</p></div><span className="shrink-0 text-sm text-stone-600">{matchingRestaurants.length} locales</span></div>
            <div className="space-y-4 @[800px]:grid @[800px]:grid-cols-2 @[800px]:gap-5 @[800px]:space-y-0">{matchingRestaurants.map(place => <RestaurantCard key={place.id} place={place} />)}</div>
            {!matchingRestaurants.length && <p className="py-8 text-center text-sm text-stone-600">No encontramos locales. Prueba otra búsqueda o categoría.</p>}
            <p className="mt-4 text-sm text-stone-600">Las direcciones y los tiempos son referenciales.</p>
          </section>}
          {(view === 'home' || browse === 'foods' || onlyFavorites) && <section className="mt-8 px-6" id={view === 'explore' ? 'browse-results' : undefined}
            role={view === 'explore' && !onlyFavorites ? 'tabpanel' : undefined} aria-labelledby={view === 'explore' && !onlyFavorites ? 'tab-foods' : undefined}>
            <div className="mb-4 flex items-center justify-between"><div><h2 className="text-lg font-bold tracking-tight">{onlyFavorites ? 'Tus platos favoritos' : view === 'home' ? 'Favoritos de cada cocina' : 'Algo delicioso'}</h2><p className="mt-1 text-sm text-stone-600">{sort ? 'Precio: de menor a mayor' : 'Cada plato, con el sello de su restaurante.'}</p></div><span className="text-xs text-stone-600">{filtered.length} platos</span></div>
            <div className="grid grid-cols-2 gap-3 @[800px]:gap-5 @[1280px]:grid-cols-4">{filtered.map(item => <FoodCard key={item.id} item={item} />)}</div>
            {filtered.length === 0 && <p className="py-10 text-center text-sm text-stone-600">No hay resultados. Prueba con otro antojo.</p>}
          </section>}
        </main>}
        {view === 'restaurant' && <main className="@[800px]:mx-auto @[800px]:max-w-4xl">
          <div className="relative"><Photo food={restaurantCover} className="h-56 w-full @[800px]:h-80 @[800px]:rounded-3xl" /><span className="absolute bottom-4 left-6 rounded-full bg-white px-3 py-2 text-sm font-semibold">{restaurant.category}</span></div>
          <div className="px-6 pt-6">
            <h1 className="text-3xl font-bold tracking-tight">{restaurant.name}</h1>
            <div className="mt-4 rounded-2xl border border-stone-200 p-4 text-sm text-stone-600">
              <p>Envío desde {money(deliveryFee)} · Precios en CLP</p>
            </div>
            <div className="mb-4 mt-8 flex items-center justify-between"><h2 className="text-xl font-bold">Menú de {restaurant.name}</h2><span className="text-sm text-stone-600">{menu.length} {menu.length === 1 ? 'plato' : 'platos'}</span></div>
            <div className="grid grid-cols-2 gap-3 @[800px]:max-w-2xl @[800px]:gap-5">{!menu.length && <p className="col-span-2 py-6 text-sm text-stone-600">Este local está preparando su menú. Vuelve pronto.</p>}{menu.map(item => <FoodCard key={item.id} item={item} />)}</div>
            <button onClick={() => go('explore')} className="mt-6 min-h-12 w-full rounded-2xl border border-[#d6a999] px-4 text-sm font-semibold text-[#a73b23] focus-visible:ring-2 focus-visible:ring-[#b64223]">Explorar otros restaurantes</button>
          </div>
        </main>}
        {view === 'detail' && <div className="px-6 pb-4"><button onClick={() => openRestaurant(restaurant)} className="flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 text-left text-sm focus-visible:ring-2 focus-visible:ring-[#b64223]"><span><span className="block text-stone-600">Preparado por</span><span className="font-semibold text-[#a73b23]">{restaurant.name}</span></span><span>Ver restaurante →</span></button></div>}
        {view === 'detail' && <main className="@[800px]:mx-6 @[800px]:grid @[800px]:grid-cols-2 @[800px]:items-start @[800px]:gap-6"><div className="relative @[800px]:sticky @[800px]:top-6"><Photo food={food} className="h-72 w-full @[800px]:h-[480px] @[800px]:rounded-3xl" /><button aria-label="Guardar producto" aria-pressed={favorites.includes(food.id)} onClick={() => favorite(food.id)} className="absolute bottom-4 right-5 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#c54b2a]"><Icon name="heart" /></button></div><div className="px-6 pt-6"><p className="text-sm font-semibold text-[#b84729]">{food.shop} · {food.category}</p><h1 className="mt-2 text-3xl font-bold tracking-tight">{food.name}</h1><div className="my-4 flex gap-5 text-sm">{food.rating && <span>★ {food.rating}</span>}{food.time && <span className="flex items-center gap-1.5"><Icon name="clock" /> {food.time} min</span>}<span>{money(food.price)}</span></div><p className="text-sm leading-7 text-stone-600">{food.description}</p><label className="mt-7 block text-sm font-semibold">A tu gusto <span className="font-normal text-stone-600">(opcional)</span><textarea value={note} onChange={e => setNote(e.target.value)} placeholder="¿Alguna indicación especial?" className="mt-3 min-h-24 w-full rounded-2xl border border-stone-200 p-4 font-normal" /></label><div className="mt-6 flex items-center gap-4"><div className="flex items-center rounded-2xl border border-stone-200"><button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Reducir cantidad" className="h-12 w-11 text-xl">−</button><span className="w-5 text-center text-sm">{quantity}</span><button onClick={() => setQuantity(quantity + 1)} aria-label="Aumentar cantidad" className="h-12 w-11 text-xl">+</button></div><button onClick={() => { if (updateCart(food.id, quantity)) go('cart'); }} className={`${button} flex-1 px-3 text-sm`}>Añadir · {money(food.price * quantity)}</button></div></div></main>}
        {view === 'cart' && <main className="px-6 @[800px]:mx-auto @[800px]:max-w-3xl"><h1 className="mb-2 mt-3 text-3xl font-bold tracking-tight">Una bolsa de felicidad.</h1><p className="mb-7 text-sm text-stone-600">{count ? `${count} ${count === 1 ? 'delicia' : 'delicias'} para ti.` : 'Tu próxima comida favorita te espera.'}</p>{foods.filter(f => cart[f.id] > 0).map(f => <div key={f.id} className="mb-4 flex gap-3 rounded-2xl border border-stone-200 bg-white p-3"><Photo food={f} className="h-24 w-24 rounded-xl" /><div className="min-w-0 flex-1"><p className="text-xs text-stone-600">{f.shop}</p><h2 className="mt-1 text-sm font-semibold">{f.name}</h2><div className="mt-2 flex items-center justify-between"><span className="text-sm font-semibold">{money(f.price * cart[f.id])}</span><div className="flex items-center"><button aria-label={`Quitar una unidad de ${f.name}`} onClick={() => updateCart(f.id, -1)} className="h-11 w-9 rounded-lg bg-[#f6f3ed] text-lg">−</button><span className="px-2 text-sm">{cart[f.id]}</span><button aria-label={`Añadir una unidad de ${f.name}`} onClick={() => updateCart(f.id, 1)} className="h-11 w-9 rounded-lg bg-[#fff0e9] text-lg">+</button></div></div></div></div>)}{count > 0 ? <><Summary subtotal={subtotal} total={total} /><button onClick={() => go('checkout')} className={`${button} mt-6 flex w-full items-center justify-between`}>Confirmar pedido <Icon name="arrow" /></button></> : <button onClick={() => go('explore')} className={`${button} mt-4 w-full`}>Encuentra algo delicioso</button>}</main>}
        {view === 'checkout' && <main className="px-6 @[800px]:mx-auto @[800px]:max-w-2xl"><h1 className="mb-6 mt-3 text-3xl font-bold tracking-tight">Casi en tu puerta.</h1><form onSubmit={placeOrder} className="space-y-6"><label className="block text-sm font-semibold">Dirección de entrega<input required value={address} onChange={e => setAddress(e.target.value)} className="mt-3 min-h-14 w-full rounded-2xl border border-stone-200 bg-white px-4 font-normal" /></label><div className="flex items-center gap-3 rounded-2xl bg-[#e9eddf] p-4"><Icon name="clock" /><div><p className="text-sm font-semibold">Entrega estimada · 25–35 min</p><p className="mt-1 text-xs text-stone-600">Recién hecho. Merece la espera.</p></div></div><div><h2 className="mb-3 text-sm font-semibold">Pago</h2><div className="rounded-2xl border border-[#ed653d] bg-[#fff4ee] p-4 text-sm">Sin cobro en línea <p className="mt-2 text-xs text-stone-600">No necesitas tarjeta. No se realizará ningún cobro.</p></div></div><Summary subtotal={subtotal} total={total} /><p className="text-xs leading-5 text-stone-600">El local recibirá las cantidades y precios confirmados.</p><button disabled={!count || sending} className={`${button} w-full disabled:bg-stone-300 disabled:text-stone-700`}>{count ? `Confirmar pedido · ${money(total)}` : 'Añade productos para pedir'}</button>{!count && <button type="button" onClick={() => go('explore')} data-no-hover className="checkout-menu-link min-h-11 w-full text-sm font-semibold text-[#b54326]">Ver el menú</button>}</form></main>}
        {view === 'profile' && <main className="space-y-5 px-6">
          {signedIn ? <><OrderHistory/><button className={button} onClick={async () => {
            try {await panelRequest('sesion/','DELETE'); setUserId(0); go('home');} catch {setMessage('No se pudo cerrar la sesión.');}
          }}>Cerrar sesión</button></> : <button className={button} onClick={() => go('login')}>Iniciar sesión</button>}
        </main>}
        <nav aria-label="Navegación principal" className="fixed bottom-0 left-1/2 z-30 flex w-full @[800px]:hidden max-w-[440px] -translate-x-1/2 justify-around rounded-t-[26px] border-t border-[#eeede7] bg-[#fdfcf9]/95 px-3 pb-5 pt-3 backdrop-blur-xl">{navigation.map(item => <button key={item.id} onClick={() => { if (item.id === 'explore' || item.id === 'home') setOnlyFavorites(false); go(item.id as View); }} aria-label={item.label} aria-current={(view === item.id || (item.id === 'explore' && (view === 'restaurant' || view === 'detail'))) ? 'page' : undefined} className={`relative flex min-h-12 w-18 flex-col items-center justify-center gap-1.5 rounded-2xl text-xs ${(view === item.id || (item.id === 'explore' && (view === 'restaurant' || view === 'detail'))) ? 'font-semibold text-[#bd4728]' : 'text-stone-600'}`}><Icon name={item.icon} />{item.label}{item.id === 'cart' && count > 0 && <span className="absolute -top-1 right-3 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#ed653d] px-1 text-xs text-white">{count}</span>}</button>)}</nav>
      </>}
      </div>
    </div>
  </div>;
}
function Summary({ subtotal, total }: { subtotal: number; total: number }) {
  return <div className="mt-7 space-y-3 rounded-2xl bg-[#f3f3ed] p-5 text-sm"><div className="flex justify-between text-stone-600"><span>Subtotal</span><span>{money(subtotal)}</span></div><div className="flex justify-between text-stone-600"><span>Gastos de envío</span><span>{money(subtotal ? deliveryFee : 0)}</span></div><div className="flex justify-between border-t border-stone-300 pt-4 text-base font-bold"><span>Total</span><span>{money(total)}</span></div><p className="text-xs text-stone-600">Todos los precios en pesos chilenos (CLP).</p></div>;
}
