// Full-page screenshots of the four site pages at 1440x900 and 390x844, plus the numbers
// the brief asks for (screens tall, sideways scroll, smallest text, tap targets, console errors).
//
// usage: NODE_PATH=<folder with playwright>/node_modules node tools/check/pages.cjs <outDir> [baseUrl]
const { chromium } = require('playwright')
const fs = require('fs')

const PAGES = [
  ['robot', ''],
  ['journey', 'journey/'],
  ['materials', 'materials/'],
  ['team', 'team/'],
]
const SIZES = [
  [1440, 900],
  [390, 844],
]

;(async () => {
  const out = process.argv[2]
  const base = (process.argv[3] || 'http://localhost:5173/').replace(/\/$/, '') + '/'
  fs.mkdirSync(out, { recursive: true })
  // GPU=1 turns on real WebGL (needed once the Robot page has its 3D viewer). Without it,
  // very tall phone pages still capture in one piece.
  const browser = await chromium.launch(process.env.GPU ? { args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] } : {})
  const report = []
  for (const [name, path] of PAGES) {
    for (const [w, h] of SIZES) {
      const page = await browser.newPage({ viewport: { width: w, height: h } })
      const errors = []
      page.on('pageerror', (e) => errors.push(String(e)))
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
      page.on('requestfailed', (r) => errors.push('FAILED ' + r.url().slice(-70)))
      await page.goto(base + path, { waitUntil: 'networkidle' })
      await page.evaluate(() => document.fonts && document.fonts.ready)
      await page.waitForTimeout(600)
      await page.screenshot({ path: `${out}/${name}-${w}x${h}.png`, fullPage: true })
      const m = await page.evaluate(() => {
        const vis = (el) => {
          const r = el.getBoundingClientRect()
          return r.width > 0 && r.height > 0
        }
        // body text only: the small monospace tags (.label, .kicker) are not body text
        const texts = [...document.querySelectorAll('main p:not(.label):not(.kicker), main li, main dd, main td')].filter(vis)
        const sizes = texts.map((el) => parseFloat(getComputedStyle(el).fontSize))
        // the numbered pins drawn on the 3D model are part of the picture, not controls to tap: the parts list is
        const taps = [...document.querySelectorAll('a, button, input, select, [role=button]')].filter((el) => vis(el) && !el.closest('.scene-root')).map((el) => {
          const r = el.getBoundingClientRect()
          return { h: Math.round(r.height), w: Math.round(r.width), inline: getComputedStyle(el).display === 'inline', text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24) }
        })
        return {
          screens: +(document.documentElement.scrollHeight / innerHeight).toFixed(2),
          scrollWidth: document.documentElement.scrollWidth,
          words: (document.querySelector('main')?.innerText || '').trim().split(/\s+/).length,
          smallestText: sizes.length ? Math.min(...sizes) : null,
          smallTaps: taps.filter((t) => !t.inline && (t.h < 44 || t.w < 44)).slice(0, 6),
          interactive: document.querySelectorAll('main button, main input, main select, main canvas, main [role=slider], main [role=button]').length,
          h1: document.querySelector('h1')?.innerText ?? null,
        }
      })
      // the words a reader sees, for the fact check
      if (w === 1440) fs.writeFileSync(`${out}/${name}-text.txt`, await page.evaluate(() => document.body.innerText))
      report.push({ page: name, size: `${w}x${h}`, ...m, errors: errors.slice(0, 4) })
      await page.close()
    }
  }
  await browser.close()
  fs.writeFileSync(`${out}/numbers.json`, JSON.stringify(report, null, 2))
  for (const r of report) {
    console.log(
      `${r.page.padEnd(9)} ${r.size.padEnd(8)} screens ${String(r.screens).padEnd(5)} scrollWidth ${r.scrollWidth} words ${r.words} smallest text ${r.smallestText}px interactive ${r.interactive}` +
        (r.smallTaps.length ? ` small taps ${r.smallTaps.length}` : '') +
        (r.errors.length ? ` ERRORS ${JSON.stringify(r.errors)}` : ''),
    )
  }
})()
