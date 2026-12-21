const { chromium } = require(process.env.PW)
const fs = require('fs')
;(async () => {
  const [, , stepsArg, tsArg, out, yaw, id = 'four-in-hand'] = process.argv
  const b = await chromium.launch({ executablePath: process.env.CH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const p = await b.newPage({ viewport: { width: 600, height: 600 } })
  await p.addInitScript(() => localStorage.setItem('knot:hints', '9'))
  p.on('console', (m) => m.type() === 'error' && console.log(m.text())); p.on('pageerror', (e) => console.log(e.message))
  p.setDefaultTimeout(8000)
  const shots = []
  for (const s of stepsArg.split(',')) for (const t of tsArg.split(',')) {
    await p.goto(`http://localhost:4180/?step=${s}&t=${t}${yaw ? '&yaw=' + yaw : ''}#${id}`); await p.waitForTimeout(120)
    shots.push((await p.screenshot()).toString('base64'))
  }
  const cols = tsArg.split(',').length, w = +(process.env.W || 400)
  await p.setViewportSize({ width: cols * w, height: stepsArg.split(',').length * w })
  await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px);background:#333">` + shots.map((s) => `<img style="width:${w - 2}px" src="data:image/png;base64,${s}">`).join(''))
  await p.waitForTimeout(300)
  fs.mkdirSync('shots', { recursive: true }); await p.screenshot({ path: 'shots/' + out }); await b.close()
})()
