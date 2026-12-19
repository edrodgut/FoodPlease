import {useState, type FormEvent} from 'react'
import {panelRequest,type ProductRow} from '../data/panel-api'
export default function MenuCreate({onCreated}:{onCreated:(row:ProductRow)=>void}) {
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form=event.currentTarget, fields=new FormData(form)
    setBusy(true)
    try {
      const row=await panelRequest<ProductRow>('panel/productos/','POST',{
        nombre:fields.get('nombre'), categoria_id:Number(fields.get('categoria')), precio:Number(fields.get('precio')), disponible:true
      })
      onCreated(row); form.reset();setError('')
    } catch(err){setError(err instanceof Error?err.message:'No se pudo crear el producto.')}
    finally{setBusy(false)}
  }
  return <details className="rounded-2xl bg-white p-5"><summary className="cursor-pointer font-bold">Nuevo producto</summary>
    <form className="mt-4 flex flex-wrap gap-4" onSubmit={submit}>
      <label>Nombre<input className="block rounded border p-2" name="nombre" required maxLength={150}/></label>
      <label>Categoría<select className="block rounded border p-2" name="categoria"><option value="1">Platos</option><option value="2">Bebidas</option><option value="3">Postres</option></select></label>
      <label>Precio en CLP<input className="block rounded border p-2" name="precio" type="number" min="100" max="1000000" required/></label>
      <button disabled={busy}>Crear producto</button>{error && <p role="alert">{error}</p>}
    </form></details>
}
