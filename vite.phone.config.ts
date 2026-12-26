import react from '@vitejs/plugin-react'
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

const out = 'dist-phone'
/** The page becomes the index, and the models travel packed: the game unpacks them itself. */
const pack = (): Plugin => ({
  name: 'monolith-phone',
  apply: 'build',
  writeBundle(_, bundle) {
    renameSync(join(out, 'phone.html'), join(out, 'index.html'))
    for (const name of Object.keys(bundle)) if (name.endsWith('.bin')) writeFileSync(join(out, name), gzipSync(readFileSync(join(out, name)), { level: 9 }))
  },
})
// Monolith alone, for a phone: npm run build:phone
export default defineConfig({
  base: './',
  publicDir: 'phone',
  plugins: [react(), pack()],
  build: { outDir: out, target: 'safari16.4', rollupOptions: { input: 'phone.html' } },
})
