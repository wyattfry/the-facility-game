import { chromium } from 'playwright'

const url = process.argv[2]
const outPath = process.argv[3]
const waitMs = Number(process.argv[4] ?? 4000)

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
const errors = []
page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()) })
page.on('pageerror', (err) => errors.push(String(err)))

await page.goto(url, { waitUntil: 'networkidle' })
await page.waitForTimeout(waitMs)
await page.screenshot({ path: outPath })
await browser.close()

console.log('Console/page errors:', errors.length ? errors : 'none')
