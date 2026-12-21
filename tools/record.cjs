// Records a demo of the app from the dev server: node tools/record.cjs <out-dir> [scale]
// Frames come from the browser's screencast with their real timestamps, so playback speed is true.
const { chromium } = require(process.env.PW)
const fs = require('fs')
const path = require('path')

const out = process.argv[2] || 'shots/rec'
const scale = Number(process.argv[3] || 2)
const GPU = process.env.GPU === '1'

;(async () => {
  fs.rmSync(out, { recursive: true, force: true })
  fs.mkdirSync(out, { recursive: true })
  const b = await chromium.launch({ executablePath: process.env.CH, args: GPU ? ['--enable-gpu', '--use-angle=d3d11'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const ctx = await b.newContext({ viewport: { width: 600, height: 600 }, deviceScaleFactor: scale, locale: process.env.LANG_TAG || 'en-US' })
  await ctx.addInitScript(() => { localStorage.setItem('knot:hints', '9') })
  const p = await ctx.newPage()
  await p.goto('http://localhost:4180/')
  await p.waitForTimeout(2500)
  const cdp = await ctx.newCDPSession(p)
  const frames = []
  cdp.on('Page.screencastFrame', async (f) => {
    frames.push({ t: f.metadata.timestamp, data: f.data })
    await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {})
  })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1, maxWidth: 600 * scale, maxHeight: 600 * scale })
  const wait = (s) => p.waitForTimeout(s * 1000)
  const key = async (k, s) => { await p.keyboard.press(k); await wait(s) }

  await wait(1.4)
  await key('ArrowDown', 0.7)
  await key('ArrowUp', 0.7)
  await key('Enter', 2.2)
  // four-in-hand: each step plays once (hold 0.7 s + its own length), then on
  for (const s of [2.9, 3.4, 3.4, 5.1, 5.0, 3.4]) await key('ArrowRight', s)
  await key('ArrowUp', 1.3)
  await key('ArrowDown', 1.0)
  await key('ArrowDown', 1.3)
  await key('ArrowUp', 1.0)
  await key('Escape', 1.2)
  for (let i = 0; i < 5; i++) await key('ArrowDown', 0.45)
  await key('Enter', 3.2)
  for (const s of [3.6, 3.6, 3.6, 4.4]) await key('ArrowRight', s)
  await key('Escape', 1.6)

  await cdp.send('Page.stopScreencast')
  await b.close()
  // ffconcat list: every frame lasts until the next one arrives
  let list = 'ffconcat version 1.0\n'
  frames.forEach((f, i) => {
    const name = `f${String(i).padStart(5, '0')}.jpg`
    fs.writeFileSync(path.join(out, name), Buffer.from(f.data, 'base64'))
    const d = i < frames.length - 1 ? frames[i + 1].t - f.t : 0.5
    list += `file ${name}\nduration ${d.toFixed(4)}\n`
  })
  fs.writeFileSync(path.join(out, 'list.txt'), list)
  const span = frames[frames.length - 1].t - frames[0].t
  console.log(`${frames.length} frames over ${span.toFixed(1)} s = ${(frames.length / span).toFixed(1)} fps`)
})()
