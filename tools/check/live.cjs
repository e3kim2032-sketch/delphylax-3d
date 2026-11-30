// Full-page screenshots of the pages that are live today, for the "old against new" check.
// usage: NODE_PATH=<folder with playwright>/node_modules node tools/check/live.cjs <outDir> [baseUrl]
const { chromium } = require('playwright')
const fs = require('fs')

const PAGES = [
  ['robot', ''],
  ['team', 'team/'],
  ['cost-notes', 'cost-notes.html'],
]
const SIZES = [
  [1440, 900],
  [390, 844],
]

;(async () => {
  const out = process.argv[2]
  const base = (process.argv[3] || 'https://e3kim2032-sketch.github.io/delphylax-3d/').replace(/\/$/, '') + '/'
  fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] })
  for (const [name, path] of PAGES) {
    for (const [w, h] of SIZES) {
      const page = await browser.newPage({ viewport: { width: w, height: h } })
      await page.goto(base + path, { waitUntil: 'networkidle' })
      await page.waitForTimeout(2500)
      // walk down the page once so anything that appears on scroll has appeared
      const total = await page.evaluate(() => document.documentElement.scrollHeight)
      for (let y = 0; y < total; y += h) {
        await page.evaluate((yy) => window.scrollTo(0, yy), y)
        await page.waitForTimeout(250)
      }
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.waitForTimeout(600)
      try {
        await page.screenshot({ path: `${out}/${name}-${w}x${h}.png`, fullPage: true })
        console.log(name, `${w}x${h}`, 'screens', (total / h).toFixed(2))
      } catch (e) {
        console.log(name, `${w}x${h}`, 'FAILED', String(e).slice(0, 120))
      }
      await page.close()
    }
  }
  await browser.close()
})()
