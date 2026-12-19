import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
export default defineConfig(({ mode }) => {
  if (!['mobile', 'web', 'locales'].includes(mode)) throw new Error('Selecciona mobile, web o locales con los scripts npm.')
  const [title, description] = mode === 'locales'
    ? ['Panel de locales', 'Gestiona el menú de tu local, actualiza precios y disponibilidad y consulta los pedidos recibidos en FoodPlease.']
    : [mode === 'mobile' ? 'Pedidos desde tu celular' : 'Menús y pedidos en línea',
       'Explora los menús de los locales, elige tus productos y consulta el historial de tus pedidos en FoodPlease.']
  const metadata = {
    name: 'foodplease-metadata',
    transformIndexHtml(html: string) {
      return html.replace('{{title}}', title).replace('{{description}}', description)
    },
  }
  const proxy = { '/api/v1/': 'http://127.0.0.1:8000' }
  return { server: { proxy }, preview: { proxy }, plugins: [metadata, react(), tailwindcss()], base: './',
    resolve: { alias: { '@entry': fileURLToPath(new URL(`./src/entries/${mode}.tsx`, import.meta.url)) } },
    build: { outDir: `dist/${mode}`, emptyOutDir: true } }
})
