import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const vite = fileURLToPath(new URL('../frontend/node_modules/vite/bin/vite.js', import.meta.url))
for (const mode of ['mobile', 'web', 'locales']) {
  const result = spawnSync(process.execPath, [vite, 'build', '--mode', mode], { stdio: 'inherit' })
  if (result.status !== 0) process.exit(result.status ?? 1)
}
