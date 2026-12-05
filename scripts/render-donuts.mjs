// Membuat public/renders/{rasa}-{top|angle}.webp dari DonutModel yang sama dengan Hero.
// Pakai: npm run renders   (butuh Playwright + Chromium terpasang di mesin)
import { createRequire } from 'node:module'
import { writeFile, mkdir } from 'node:fs/promises'
import { createServer } from 'vite'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

const flavors = ['chocolate', 'berry', 'matcha', 'caramel']
const views = ['angle', 'top']

const server = await createServer({ server: { port: 4190, strictPort: true }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: 900, height: 900 } })
page.on('pageerror', (e) => console.error('pageerror', e.message))
await mkdir('public/renders', { recursive: true })

for (const id of flavors) {
  for (const view of views) {
    await page.goto(`http://localhost:4190/?render=${id}&view=${view}`)
    await page.waitForFunction(() => typeof window.__renderResult === 'string', null, { timeout: 120_000 })
    const data = await page.evaluate(() => window.__renderResult)
    const buf = Buffer.from(data.split(',')[1], 'base64')
    await writeFile(`public/renders/${id}-${view}.webp`, buf)
    console.log(`renders/${id}-${view}.webp  ${(buf.length / 1024).toFixed(0)} KB`)
  }
}

await browser.close()
await server.close()
