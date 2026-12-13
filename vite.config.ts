import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
export default defineConfig(({ mode }) => {
  if (!['mobile', 'web', 'locales'].includes(mode)) throw new Error('Selecciona mobile, web o locales con los scripts npm.')
  const proxy = { '/api/v1/': 'http://127.0.0.1:8000' }
  return { server: { proxy }, preview: { proxy }, plugins: [react(), tailwindcss()], base: './',
    resolve: { alias: { '@entry': fileURLToPath(new URL(`./src/entries/${mode}.tsx`, import.meta.url)) } },
    build: { outDir: `dist/${mode}`, emptyOutDir: true } }
})
