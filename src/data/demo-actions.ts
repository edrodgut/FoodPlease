export type MenuResult = { ok: boolean; message: string; errors?: Record<string, string> }
export async function saveProduct(_form: FormData): Promise<MenuResult> {
  return { ok: true, message: 'Formulario recorrido. El prototipo no guarda productos ni modifica otras interfaces.' }
}
