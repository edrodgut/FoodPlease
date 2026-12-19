import hamburguesa from '../assets/menu/hamburguesa.webp'
import ensalada from '../assets/menu/ensalada.webp'
import pizza from '../assets/menu/pizza.webp'
import sushi from '../assets/menu/sushi.webp'

export const menuImages = { hamburguesa, ensalada, pizza, sushi }

// Match only known dishes. Unknown products keep the neutral placeholder.
export function menuImage(name: string): string {
  const dish = name.trim().toLowerCase()
  switch (dish) {
    case 'hamburguesa':
    case 'hamburguesa clásica con queso':
      return hamburguesa
    case 'ensalada':
    case 'bowl verde de la casa':
      return ensalada
    case 'pizza':
    case 'pizza margarita con burrata':
      return pizza
    case 'sushi':
    case 'selección de sushi de salmón':
      return sushi
    default:
      return ''
  }
}
