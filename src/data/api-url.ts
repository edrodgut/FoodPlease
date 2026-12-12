/// <reference types="vite/client" />
import { Capacitor } from '@capacitor/core'

export function apiUrl(path: string) {
  const base = Capacitor.isNativePlatform() ? import.meta.env.VITE_FOODPLEASE_API_ORIGIN : ''
  if (Capacitor.isNativePlatform() && !base?.startsWith('https://')) {
    throw new Error('Configura el origen HTTPS de la API para la compilación móvil.')
  }
  return (base || '').replace(/\/$/, '') + '/api/v1/' + path
}
