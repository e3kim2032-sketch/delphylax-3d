// Checks the BUILT site (npm run build, then npm run preview): things the dev server hides.
// For every page at both sizes: broken images, asset requests answered with a web page
// instead of the file (a wrong path), script errors, and whether the 3D loaded.
//
// usage: NODE_PATH=<folder with playwright>/node_modules node tools/check/prod.cjs <outDir> [baseUrl]
const { chromium } = require('playwright')
const fs = require('fs')

const PAGES = [['robot', ''], ['journey', 'journey/'], ['materials', 'materials/'], ['team', 'team/'], ['pitch', 'pitch/']]

;(async () => {
  const out = process.argv[2]
  const base = (process.argv[3] || 'http://localhost:4173/').replace(/\/$/, '') + '/'
  fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] })
  let problems = 0
  for (const [name, path] of PAGES) {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const page = await browser.newPage({ viewport: { width: w, height: h } })
      const bad = []
      page.on('pageerror', (e) => bad.push('script error: ' + String(e).slice(0, 140)))
      page.on('requestfailed', (r) => bad.push('failed: ' + r.url().slice(-60)))
      page.on('response', (r) => {
        const url = r.url()
        const type = r.headers()['content-type'] || ''
        if (r.status() >= 400) bad.push(r.status() + ': ' + url.slice(-60))
        else if (/\.(glb|png|webp|jpg|svg|woff2|js|css)(\?|$)/.test(url) && type.includes('text/html')) bad.push('wrong path (got a web page): ' + url.slice(-60))
      })
      await page.goto(base + path, { waitUntil: 'networkidle' })
      await page.waitForTimeout(name === 'materials' || name === 'team' ? 800 : 4500)
      if (name === 'journey') {
        await page.evaluate(() => document.getElementById('f-thruster-clamp')?.scrollIntoView({ block: 'center' }))
        await page.click('#f-thruster-clamp button').catch(() => {})
        await page.waitForTimeout(2500)
      }
      const info = await page.evaluate(() => ({
        brokenImages: [...document.images].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute('src')),
        canvases: document.querySelectorAll('canvas').length,
      }))
      for (const src of info.brokenImages) bad.push('broken image: ' + src)
      await page.screenshot({ path: `${out}/prod-${name}-${w}.png` })
      const uniq = [...new Set(bad)]
      problems += uniq.length
      console.log(`${name.padEnd(9)} ${String(w).padEnd(5)} canvases ${info.canvases} ${uniq.length ? 'PROBLEMS ' + JSON.stringify(uniq) : 'ok'}`)
      await page.close()
    }
  }
  await browser.close()
  console.log(problems ? `${problems} problem(s)` : 'no problems')
  process.exit(problems ? 1 : 0)
})()
