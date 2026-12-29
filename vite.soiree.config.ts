import { createHash } from 'node:crypto'
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import { MORCEAU, nomMorceau } from './src/soiree/couteau.ts'

const out = process.env.SORTIE || 'dist-soiree'
/** /soiree/ is the wall, /soiree/t is a phone; /soiree/manoir and /soiree/m, the same two for the investigation. */
const pages = (): Plugin => ({
  name: 'soiree',
  apply: 'build',
  writeBundle() {
    renameSync(join(out, 'soiree-mur.html'), join(out, 'index.html'))
    renameSync(join(out, 'soiree-tel.html'), join(out, 't.html'))
    renameSync(join(out, 'soiree-manoir.html'), join(out, 'manoir.html'))
    renameSync(join(out, 'soiree-enquete.html'), join(out, 'm.html'))
    // A new page means a new worker, which throws away what the last one kept.
    const sw = join(out, 'sw.js'), version = createHash('sha256').update(readFileSync(join(out, 't.html'))).digest('hex').slice(0, 10)
    writeFileSync(sw, readFileSync(sw, 'utf8').replace('__VERSION__', version))
  },
})
/** The voice and the noises travel in pieces: a projector's connection may be slow, or break. */
const morceaux = (): Plugin => ({
  name: 'soiree-morceaux',
  generateBundle(_, tout) {
    for (const [nom, f] of Object.entries(tout)) {
      if (f.type !== 'asset' || !/\/(voix|sons|suite|monde|corbelune)-[^/]+\.bin$/.test(nom)) continue
      const b = f.source as Uint8Array
      for (let i = 0; i * MORCEAU < b.length; i++) this.emitFile({ type: 'asset', fileName: nomMorceau(nom, i), source: b.slice(i * MORCEAU, (i + 1) * MORCEAU) })
      delete tout[nom]
    }
  },
  configureServer(s) {
    s.middlewares.use((q, r, next) => {
      const [, nom, i] = /\/src\/soiree\/(voix|sons|suite|monde|corbelune\/corbelune)-(\d{3})\.bin/.exec(q.url ?? '') ?? []
      if (!nom) return next()
      r.end(readFileSync(`src/soiree/${nom}.bin`).subarray(Number(i) * MORCEAU, (Number(i) + 1) * MORCEAU))
    })
  },
})
// La Nuit du Flamant: npm run build:soiree. The wall may be an old browser in a projector.
export default defineConfig({
  base: '/soiree/',
  publicDir: 'src/soiree/app',
  plugins: [morceaux(), pages()],
  server: { proxy: { '/soiree/ws': { target: 'ws://127.0.0.1:8791', ws: true } } },
  build: { outDir: out, assetsDir: 's', target: ['chrome80', 'safari15'], rollupOptions: { input: ['soiree-mur.html', 'soiree-tel.html', 'soiree-manoir.html', 'soiree-enquete.html'] } },
})
