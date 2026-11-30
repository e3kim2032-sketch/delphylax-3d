// Screenshots of every slide and step of the pitch deck, as still frames (reduced motion),
// so the pitch can be compared before and after site-v2 work. The pitch must not change.
//
// usage: NODE_PATH=<folder with playwright>/node_modules node tools/check/pitch.cjs <outDir> [baseUrl]
const { chromium } = require('playwright')
const fs = require('fs')

;(async () => {
  const out = process.argv[2]
  const base = (process.argv[3] || 'http://localhost:5173/').replace(/\/$/, '') + '/'
  fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] })
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.goto(base + 'pitch/#1', { waitUntil: 'networkidle' })
  await page.waitForTimeout(4500)
  let n = 0
  for (let guard = 0; guard < 60; guard++) {
    const hash = await page.evaluate(() => location.hash)
    await page.waitForTimeout(1500)
    await page.screenshot({ path: `${out}/slide-${hash.slice(1).replace('.', '_').padStart(2, '0')}.png` })
    n++
    await page.keyboard.press('ArrowRight')
    await page.waitForTimeout(200)
    if ((await page.evaluate(() => location.hash)) === hash) break
  }
  console.log('pitch slides and steps:', n, 'errors:', JSON.stringify(errors.slice(0, 5)))
  await browser.close()
})()
