const { chromium } = require(process.env.PW)
;(async () => {
  const b = await chromium.launch({ executablePath: process.env.CH, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
  const p = await b.newPage({ viewport: { width: 600, height: 600 }, deviceScaleFactor: 2 }); p.setDefaultTimeout(8000)
  await p.goto('http://localhost:4180/?step=7&t=1&yaw=-0.2#four-in-hand'); await p.waitForTimeout(400)
  await p.addStyleTag({ content: 'header,#caption,#progress,#hint{display:none!important}#gl{mask:none!important;-webkit-mask:none!important}' })
  await p.screenshot({ path: 'shots/icon-raw.png' }); await b.close()
})()
