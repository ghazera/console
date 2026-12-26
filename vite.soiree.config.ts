import { renameSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

const out = process.env.SORTIE || 'dist-soiree'
/** /soiree/ is the wall, /soiree/t is a phone. */
const pages = (): Plugin => ({
  name: 'soiree',
  apply: 'build',
  writeBundle() {
    renameSync(join(out, 'soiree-mur.html'), join(out, 'index.html'))
    renameSync(join(out, 'soiree-tel.html'), join(out, 't.html'))
  },
})
// La Nuit du Flamant: npm run build:soiree. The wall may be an old browser in a projector.
export default defineConfig({
  base: '/soiree/',
  publicDir: false,
  plugins: [pages()],
  server: { proxy: { '/soiree/ws': { target: 'ws://127.0.0.1:8791', ws: true } } },
  build: { outDir: out, assetsDir: 's', target: ['chrome80', 'safari15'], rollupOptions: { input: ['soiree-mur.html', 'soiree-tel.html'] } },
})
