// Viewport screenshots of the two 3D pages as a reader meets them, which a full-page
// screenshot cannot show: the Robot page section by section with the live scene behind it,
// and the Journey page with a failure chosen and the dial moved.
//
// usage: NODE_PATH=<folder with playwright>/node_modules node tools/check/states.cjs <outDir> [baseUrl]
const { chromium } = require('playwright')
const fs = require('fs')

const SIZES = [
  [1440, 900],
  [390, 844],
]

;(async () => {
  const out = process.argv[2]
  const base = (process.argv[3] || 'http://localhost:5173/').replace(/\/$/, '') + '/'
  fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch({ args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] })
  for (const [w, h] of SIZES) {
    const tag = `${w}x${h}`
    const errors = []

    // ---- Robot: every section, one screen at a time, top to bottom
    let page = await browser.newPage({ viewport: { width: w, height: h } })
    page.on('pageerror', (e) => errors.push('robot ' + String(e).slice(0, 140)))
    await page.goto(base, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts && document.fonts.ready)
    await page.waitForTimeout(4500)
    const total = await page.evaluate(() => document.documentElement.scrollHeight)
    let n = 0
    for (let y = 0; y < total - 40; y += Math.round(h * 0.92)) {
      await page.evaluate((yy) => window.scrollTo(0, yy), y)
      await page.waitForTimeout(1900)
      n++
      await page.screenshot({ path: `${out}/robot-${tag}-${String(n).padStart(2, '0')}.png` })
    }
    await page.close()

    // ---- Journey: the top, a chosen failure with a part, one with none, and the dial moved back
    page = await browser.newPage({ viewport: { width: w, height: h } })
    page.on('pageerror', (e) => errors.push('journey ' + String(e).slice(0, 140)))
    await page.goto(base + 'journey/', { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts && document.fonts.ready)
    await page.waitForTimeout(3500)
    await page.screenshot({ path: `${out}/journey-${tag}-01-top.png` })
    const choose = async (id, name) => {
      await page.evaluate((i) => document.getElementById(i).scrollIntoView({ block: 'center' }), id)
      await page.waitForTimeout(400)
      await page.click(`#${id} h3 button, #${id} h4 button, #${id} button`)
      // take the pointer off the list, so no card is lit by a resting mouse
      await page.mouse.move(2, h - 2)
      await page.waitForTimeout(2600)
      await page.screenshot({ path: `${out}/journey-${tag}-${name}.png` })
    }
    await choose('f-thruster-clamp', '02-chosen-thrusters')
    if (w < 800) {
      await page.evaluate(() => document.getElementById('boat')?.scrollIntoView({ block: 'start' }))
      await page.waitForTimeout(1500)
      await page.screenshot({ path: `${out}/journey-${tag}-02b-stage.png` })
    }
    await choose('f-sonar-2', '03-chosen-no-part')
    await page.evaluate(() => document.getElementById('dial').scrollIntoView({ block: 'start' }))
    const slider = page.locator('#dial input[type=range]')
    await slider.focus()
    for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowLeft')
    await page.mouse.move(2, h - 2)
    await page.waitForTimeout(900)
    await page.screenshot({ path: `${out}/journey-${tag}-04-dial-nov22.png` })
    await page.evaluate(() => document.getElementById('f-esp32-2').scrollIntoView({ block: 'center' }))
    await page.waitForTimeout(900)
    await page.screenshot({ path: `${out}/journey-${tag}-05-dimmed-cards.png` })
    await page.close()
    console.log(tag, 'robot screens', n, errors.length ? 'ERRORS ' + JSON.stringify(errors.slice(0, 3)) : 'ok')
  }
  await browser.close()
})()
