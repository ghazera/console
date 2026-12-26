// The icons of the application, drawn by the game itself: Marcel, as large as life.
// node tools/soiree/icones.mjs http://127.0.0.1:8791   (the relay, serving a built game)
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
const base = process.argv[2] ?? 'http://127.0.0.1:8791', b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: ['--use-gl=swiftshader'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } })
await p.goto(`${base}/soiree/`)
await p.waitForFunction(() => window.soiree)
for (const [n, k, nom] of [[180, 1, '180'], [192, 1, '192'], [512, 1, '512'], [512, 0.8, 'masque']]) {
  const url = await p.evaluate(([n, k]) => {
    const { marcel } = window.soiree.jeu, c = document.createElement('canvas'), g = c.getContext('2d')
    c.width = c.height = n
    g.translate((n * (1 - k)) / 2, (n * (1 - k)) / 2), g.scale((n * k) / 512, (n * k) / 512)
    // The lamp behind him, as on stage.
    for (const [r, f] of [[760, '#1d0a22'], [244, '#ff8a4d'], [214, '#ffc94d'], [180, '#3a1238']]) (g.fillStyle = f), g.beginPath(), g.arc(256, 256, r, 0, 7), g.fill()
    marcel.habille('lunettes')
    marcel.micro = false
    marcel.humeur = 'fier'
    for (let i = 0; i < (n === 180 ? 90 : 0); i++) marcel.step(1 / 60)
    g.translate(118, 1346), g.scale(1.72, 1.72)
    // Head and neck only: a finger would show at the edge.
    g.beginPath(), g.rect(-300, -900, 700, 390), g.rect(-300, -600, 420, 400), g.clip()
    marcel.draw(g)
    return c.toDataURL('image/png')
  }, [n, k])
  writeFileSync(`src/soiree/app/icone-${nom}.png`, Buffer.from(url.split(',')[1], 'base64'))
}
await b.close()
