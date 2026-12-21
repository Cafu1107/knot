// Store screenshots at the glasses' own 600 x 600: node tools/store-shots.cjs [en|tr]
const { chromium } = require(process.env.PW)
const fs = require('fs')

const lang = process.argv[2] || 'en'
const shots = [
  ['1-list', '', 0],
  ['2-four-in-hand', '?step=4&t=0.55&yaw=-0.25#four-in-hand', 0],
  ['3-windsor', '?step=8&t=1&yaw=-0.2#windsor', 0],
  ['4-bow-tie', '?step=7&t=1&yaw=-0.3#bow-tie', 0],
  ['5-bowline', '?step=3&t=0.6&yaw=-0.2#bowline', 0],
  ['6-sheet-bend', '?step=4&t=1&yaw=0.35#sheet-bend', 0],
]

;(async () => {
  const dir = `docs/store/${lang}`
  fs.mkdirSync(dir, { recursive: true })
  const b = await chromium.launch({ executablePath: process.env.CH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const ctx = await b.newContext({ viewport: { width: 600, height: 600 } })
  await ctx.addInitScript((l) => {
    localStorage.setItem('knot:hints', '9')
    localStorage.setItem('knot:lang', l)
    localStorage.setItem('knot:learned', 'four-in-hand pratt square-knot')
  }, lang)
  const p = await ctx.newPage()
  for (const [name, query] of shots) {
    await p.goto('http://localhost:4180/' + query)
    await p.waitForTimeout(name === '1-list' ? 1800 : 250)
    if (name === '1-list') { await p.evaluate(() => document.getElementById('list').scrollTo(0, 0)); await p.waitForTimeout(300) }
    await p.screenshot({ path: `${dir}/${name}.png` })
  }
  await b.close()
  console.log('saved', shots.length, 'to', dir)
})()
