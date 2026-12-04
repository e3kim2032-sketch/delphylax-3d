// Measures the Robot hero's text contrast against the live 3D scene behind it.
// For each size it saves the hero as the reader sees it, the same frame with the text
// made invisible (so only what is BEHIND the text is left), and the boxes of every piece
// of text with its colour. tools/check/contrast.py then works out the contrast.
//
// usage: NODE_PATH=<folder with playwright>/node_modules node tools/check/contrast.cjs <outDir> [baseUrl]
const { chromium } = require('playwright')
const fs = require('fs')

const SIZES = [
  [1440, 900],
  [1280, 800],
  [390, 844],
]

;(async () => {
  const out = process.argv[2]
  const base = (process.argv[3] || 'http://localhost:5173/').replace(/\/$/, '') + '/'
  fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] })
  for (const [w, h] of SIZES) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 })
    await page.goto(base, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts && document.fonts.ready)
    await page.waitForTimeout(5000)
    // With the live scene the Robot page is a film (src/pages/robot/film): its hero is a moment of it.
    // AT=<seconds> goes to that moment of the film (the page offers window.__film.seek) and measures the titles there.
    const film = await page.evaluate(() => !!document.querySelector('.film-stage'))
    if (film) {
      await page.evaluate((at) => window.__film.seek(at), parseFloat(process.env.AT || '16.5'))
      await page.waitForTimeout(2600)
    }
    const ROOT = film ? '.film-stage' : '#hero'
    await page.screenshot({ path: `${out}/hero-${w}x${h}.png` })
    // every element in the hero that holds text of its own
    const boxes = await page.evaluate((root) => {
      const res = []
      const walk = document.createTreeWalker(document.querySelector(root), NodeFilter.SHOW_TEXT)
      const seen = new Set()
      while (walk.nextNode()) {
        const node = walk.currentNode
        if (!node.textContent.trim()) continue
        const el = node.parentElement
        if (seen.has(el)) continue
        seen.add(el)
        const cs = getComputedStyle(el)
        if (cs.visibility === 'hidden' || cs.display === 'none') continue
        // text that is faded right out (a name that only shows when its dot is pointed at) is not on screen
        let shown = 1
        for (let up = el; up && up !== document.documentElement; up = up.parentElement) shown *= parseFloat(getComputedStyle(up).opacity)
        if (shown < 0.05) continue
        const range = document.createRange()
        range.selectNodeContents(el)
        for (const r of range.getClientRects()) {
          if (r.width < 4 || r.height < 4 || r.bottom < 0 || r.top > innerHeight) continue
          res.push({ text: el.textContent.trim().slice(0, 40), color: cs.color, size: parseFloat(cs.fontSize), weight: cs.fontWeight, x: r.left, y: r.top, w: r.width, h: r.height })
        }
      }
      return res
    }, ROOT)
    // three frames with the text invisible: the water moves, so take more than one
    await page.addStyleTag({
      content: '#hero, #hero * { color: transparent !important; text-shadow: none !important; -webkit-text-fill-color: transparent !important; } #hero .stamp, #hero .chip, #hero .btn-primary, #hero .btn-secondary { border-color: transparent !important; } #hero .stamp__word::before { background: transparent !important; } #hero img { visibility: hidden; } #hero .film-chapters__track, #hero .film-play i { visibility: hidden; }'.replaceAll('#hero', ROOT),
    })
    for (let i = 0; i < 3; i++) {
      await page.waitForTimeout(700)
      await page.screenshot({ path: `${out}/behind-${w}x${h}-${i}.png` })
    }
    fs.writeFileSync(`${out}/boxes-${w}x${h}.json`, JSON.stringify(boxes))
    console.log(`${w}x${h}`, boxes.length, 'text boxes')
    await page.close()
  }
  await browser.close()
})()
