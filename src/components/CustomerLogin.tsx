import {useState, type FormEvent} from 'react'
import {panelRequest, type Session} from '../data/panel-api'

export default function CustomerLogin({onLogin, onBack}: {onLogin:(id:number)=>void; onBack:()=>void}) {
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    setBusy(true)
    try {
      const identity=await panelRequest<Session>('sesion/','POST',Object.fromEntries(data))
      if(identity.rol!=='cliente') throw new Error('Usa una cuenta de cliente.')
      onLogin(identity.usuario_id)
    } catch(err) {setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.')}
    finally {setBusy(false)}
  }
  return <form onSubmit={submit} className="space-y-5 rounded-3xl bg-white p-6">
    <h1 className="text-3xl font-bold">Inicia sesión</h1>
    <label className="block">Correo del cliente<input className="block w-full rounded-xl border p-3" type="email" name="correo" autoComplete="username" required/></label>
    <label className="block">Contraseña<input className="block w-full rounded-xl border p-3" type="password" name="contrasena" autoComplete="current-password" required/></label>
    {error && <p role="alert">{error}</p>}
    <button disabled={busy} className="rounded-xl bg-orange-800 px-5 py-3 text-white">Entrar</button>
    <button type="button" className="px-3" onClick={onBack}>Volver</button>
  </form>
}
