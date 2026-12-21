import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs'
const f = (e) => readFileSync('dist/assets/' + readdirSync('dist/assets').find((n) => n.endsWith(e)), 'utf8')
const js = f('.js').replaceAll('</script', '<\\/script'), css = f('.css')
let h = readFileSync('dist/index.html', 'utf8')
h = h.replace(/<script type="module"[^>]*><\/script>/, '').replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`)
  .replace('width=600', 'width=device-width, initial-scale=1')
  .replace('</title>', '</title>\n<meta name="claude:search" content="Animated 3D lessons for three necktie knots, the bow tie and seven rope knots, such as the Windsor and the bowline. Pick a knot from the list and follow looping steps you can turn around; a hands-free mode reads them aloud. Orange moves, blue stays, on black. Made for smart glasses, like an animated knots app.">')
  .replace('</body>', () => `<script type="module">${js}</script>\n</body>`)
mkdirSync('single', { recursive: true }); writeFileSync('single/index.html', h)
