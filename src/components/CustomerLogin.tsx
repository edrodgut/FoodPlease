import {useState, type FormEvent} from 'react'
import {panelRequest, type Session} from '../data/panel-api'

export default function CustomerLogin({onLogin, onBack}: {onLogin:(id:number)=>void; onBack:()=>void}) {
  const [register,setRegister]=useState(false)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data=new FormData(e.currentTarget)
    if (register && data.get('contrasena') !== data.get('confirmacion')) {
      setError('Las contraseñas no coinciden.')
      return
    }
    data.delete('confirmacion')
    setError('')
    setBusy(true)
    try {
      const identity=await panelRequest<Session>(register ? 'registro/' : 'sesion/','POST',Object.fromEntries(data))
      if(identity.rol!=='cliente') throw new Error('Usa una cuenta de cliente.')
      onLogin(identity.usuario_id)
    } catch(err) {setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión.')}
    finally {setBusy(false)}
  }
  return <form onSubmit={submit} className="space-y-5 rounded-3xl bg-white p-6">
    <h1 className="text-3xl font-bold">{register ? 'Crea tu cuenta' : 'Inicia sesión'}</h1>
    <label className="block">{register ? 'Alias de cliente' : 'Alias o cuenta de prueba'}
      <input className="block w-full rounded-xl border p-3" type="text" name="usuario" autoComplete="username"
        autoCapitalize="none" spellCheck={false} required maxLength={register ? 30 : 150}
        pattern={register ? '[A-Za-z][A-Za-z0-9_]{2,29}' : undefined}
        placeholder={register ? 'Ej. pizza_42' : 'pizza_42 o cliente@foodplease.demo'}
        aria-describedby="alias-help"/>
    </label>
    <p id="alias-help" className="text-sm text-stone-600">{register
      ? 'Usa un alias ficticio y una contraseña de prueba. Evita datos personales. El alias debe empezar con una letra y tener de 3 a 30 caracteres (A-Z, 0-9 o guion bajo).'
      : 'Si tienes una cuenta de prueba, escribe su identificador completo.'}</p>
    <label key={String(register)} className="block">Contraseña
      {register && <span className="block text-sm text-stone-600">De 8 a 128 caracteres</span>}
      <input className="block w-full rounded-xl border p-3" type="password" name="contrasena"
        minLength={register ? 8 : undefined} maxLength={register ? 128 : undefined}
        autoComplete={register ? 'new-password' : 'current-password'} required/>
    </label>
    {register && <label className="block">Confirma tu contraseña
      <input className="block w-full rounded-xl border p-3" type="password" name="confirmacion" autoComplete="new-password" required/>
    </label>}
    {error && <p role="alert">{error}</p>}
    <button disabled={busy} className="w-full rounded-xl bg-orange-800 px-5 py-3 text-white disabled:opacity-60">
      {busy ? 'Procesando…' : register ? 'Crear cuenta' : 'Entrar'}
    </button>
    <button type="button" disabled={busy} className="block w-full font-semibold text-orange-900 underline"
      onClick={() => {setRegister(!register); setError('')}}>
      {register ? '¿Ya tienes cuenta? Inicia sesión' : '¿No tienes cuenta? Regístrate'}
    </button>
    <button type="button" disabled={busy} className="block w-full" onClick={onBack}>Volver</button>
  </form>
}
