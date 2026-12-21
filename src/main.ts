import { draw } from './draw'
import { guides } from './guides'
import type { Guide } from './guide'
import { Renderer } from './render'

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const params = new URLSearchParams(location.search)
const frozen = params.has('t') ? Number(params.get('t')) : null

const canvas = $<HTMLCanvasElement>('gl')
const ratio = Math.min(2, window.devicePixelRatio || 1)
canvas.width = canvas.height = 600 * ratio
const renderer = new Renderer(canvas)

const HOLD_BEFORE = 0.7, HOLD_AFTER = 1.5, LOOPS = 3
let guide: Guide | null = null
let step = 0
let clock = 0
let loops = 0
let playing = true
let cam: [number, number] = [14, 0]
let last = 0

const read = (key: string) => { try { return localStorage.getItem('knot:' + key) ?? '' } catch { return '' } }
const write = (key: string, value: string) => { try { localStorage.setItem('knot:' + key, value) } catch { /* private mode */ } }
let handsFree = read('handsfree') === '1'
const learned = new Set(read('learned').split(' ').filter(Boolean))

const TURN = 0.6, MOST = 1.2
let turn = 0
let turned = 0
const turnBy = (a: number) => { turn = Math.min(MOST, Math.max(-MOST, turn + a)) }

function say(text: string): void {
  if (!handsFree || !('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'en-US'
  u.rate = 0.95
  speechSynthesis.speak(u)
}

const list = $('list')
function buildList(): void {
  const row = (attrs: string, title: string, detail: string, art: string) => `<button ${attrs}>${art}<span><b>${title}</b><small>${detail}</small></span><svg viewBox="0 0 24 24" role="img" aria-label="Learned"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`
  let html = row('id="hands"', 'Hands-free', '', '<i class="switch"></i>'), group = ''
  for (const g of guides) {
    if (g.group !== group) html += `<h2>${group = g.group}</h2>`
    html += row(`data-id="${g.id}"`, g.name, g.use, `<canvas width="144" height="144"></canvas>`)
  }
  list.innerHTML = html
  list.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button')
    if (b?.dataset.id) location.hash = b.dataset.id
    else if (b?.id === 'hands') { handsFree = !handsFree; write('handsfree', handsFree ? '1' : '0'); showHands(); say('Hands-free on') }
  })
  list.addEventListener('focusin', (e) => (e.target as Element).scrollIntoView({ block: 'center', behavior: 'smooth' }))
  showHands()
  showLearned()
}
function showLearned(): void {
  for (const b of list.querySelectorAll<HTMLElement>('[data-id]')) b.classList.toggle('learned', learned.has(b.dataset.id!))
}
function showHands(): void {
  const b = $('hands')
  b.setAttribute('aria-pressed', String(handsFree))
  b.querySelector('small')!.textContent = handsFree ? 'On. Reads each step and moves on' : 'Off. You change the steps'
}
/** Small pictures of the finished knots, drawn once by the same renderer. */
function thumbnails(): void {
  const buttons = [...list.querySelectorAll<HTMLElement>('[data-id]')]
  const one = () => {
    const b = buttons.shift()
    if (!b || guide) { if (b) buttons.unshift(b); return b && setTimeout(one, 400) }
    const g = guides.find((x) => x.id === b.dataset.id)!, s = g.steps[g.steps.length - 1]
    draw(renderer, s.scene(1), g.group === 'Ties' ? [5.6, 1] : [8.5, s.camera[1] * 0.75], -0.12)
    b.querySelector('canvas')!.getContext('2d')!.drawImage(canvas, 0, 0, 144, 144)
    requestAnimationFrame(one)
  }
  one()
}

const progress = $('progress')
function show(): void {
  if (!guide) return
  const s = guide.steps[step]
  $('title').textContent = s.title
  $('detail').textContent = s.detail
  $('count').textContent = `${step + 1} of ${guide.steps.length}`
  progress.querySelectorAll('li').forEach((li, i) => { li.className = i === step ? 'now' : i < step ? 'done' : '' })
  $('next').textContent = step === guide.steps.length - 1 ? 'Again' : 'Next'
  say(`${s.title}. ${s.detail}`)
}
function go(to: number): void {
  if (!guide) return
  step = (to + guide.steps.length) % guide.steps.length
  clock = loops = 0
  setPlaying(true)
  show()
}
const next = () => go(step + 1)
const back = () => { if (step > 0) go(step - 1); else clock = 0 }
function setPlaying(on: boolean): void {
  playing = on
  $('play').textContent = on ? 'Pause' : 'Play'
  document.body.classList.toggle('still', !on)
}

let opened = ''
function route(): void {
  const g = guides.find((x) => x.id === location.hash.slice(1)) ?? null
  const was = opened
  guide = g
  opened = g?.id ?? ''
  document.body.classList.toggle('guide', !!g)
  if (g) {
    $('name').textContent = g.name
    progress.replaceChildren(...g.steps.map(() => document.createElement('li')))
    cam = [...g.steps[0].camera]
    turn = turned = 0
    hint()
    ;(document.activeElement as HTMLElement | null)?.blur()
    go(Number(params.get('step') ?? 1) - 1)
    last = performance.now()
    schedule()
  } else {
    if ('speechSynthesis' in window) speechSynthesis.cancel()
    showLearned()
    const b = list.querySelector<HTMLElement>(`[data-id="${was || guides[0].id}"]`)!
    b.focus({ preventScroll: true })
    b.scrollIntoView({ block: 'center' })
  }
}
/** Shown on the first two visits to a lesson; the words match the way this screen is driven. */
function hint(): void {
  const seen = Number(read('hints'))
  if (seen >= 2) return
  write('hints', String(seen + 1))
  const h = $('hint')
  h.textContent = !document.body.classList.contains('roomy') ? 'Left, right: steps. Up, down: turn it. Pinch: pause'
    : matchMedia('(pointer: coarse)').matches ? 'Drag to turn it. Tap to pause' : 'Drag to turn it. Click to pause'
  h.classList.add('on')
  setTimeout(() => h.classList.remove('on'), 6000)
}
const close = () => { location.hash = '' }

const calm = matchMedia('(prefers-reduced-motion: reduce)')
const ease = (t: number) => t * t * (3 - 2 * t)
let queued = 0
function frame(now: number): void {
  if (!guide) return
  const dt = Math.min(0.1, Math.max(0, now - last) / 1000)
  last = now
  const s = guide.steps[step], total = HOLD_BEFORE + s.seconds + HOLD_AFTER
  if (playing) clock += dt
  if (clock >= total) {
    clock = 0
    if (step === guide.steps.length - 1 && !learned.has(guide.id)) { learned.add(guide.id); write('learned', [...learned].join(' ')) }
    if (++loops >= LOOPS && handsFree && step < guide.steps.length - 1) return void (next(), schedule())
  }
  const t = frozen ?? ease(Math.min(1, Math.max(0, (clock - HOLD_BEFORE) / s.seconds)))
  const k = frozen === null ? 1 - Math.exp(-dt * 4) : 1
  cam = [cam[0] + (s.camera[0] - cam[0]) * k, cam[1] + (s.camera[1] - cam[1]) * k]
  turned += (turn - turned) * (frozen === null ? 1 - Math.exp(-dt * 7) : 1)
  const yaw = params.has('yaw') ? Number(params.get('yaw')) : turned - 0.16 + (calm.matches ? 0 : 0.1 * Math.sin(now / 2600))
  draw(renderer, s.scene(t), cam, yaw)
  if (frozen === null) schedule()
}
function schedule(): void {
  cancelAnimationFrame(queued)
  queued = requestAnimationFrame(frame)
}

addEventListener('keydown', (e) => {
  const button = e.target instanceof HTMLButtonElement
  if (!guide) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const all = [...list.querySelectorAll('button')], i = all.indexOf(document.activeElement as HTMLButtonElement)
    all[Math.min(all.length - 1, Math.max(0, i + (e.key === 'ArrowDown' ? 1 : -1)))].focus({ preventScroll: true })
  } else if (e.key === 'ArrowRight') next()
  else if (e.key === 'ArrowLeft') back()
  else if (e.key === 'ArrowUp') turnBy(TURN)
  else if (e.key === 'ArrowDown') turnBy(-TURN)
  else if (e.key === 'Escape' || e.key === 'Backspace') close()
  else if ((e.key === 'Enter' || e.key === ' ') && !button) setPlaying(!playing)
  else return
  if (!button || e.key.startsWith('Arrow')) e.preventDefault()
})
let grab: { x: number; from: number; moved: boolean } | null = null
const stage = $('stage')
stage.addEventListener('pointerdown', (e) => { grab = { x: e.clientX, from: turn, moved: false }; stage.setPointerCapture(e.pointerId) })
stage.addEventListener('pointermove', (e) => {
  if (!grab) return
  const d = e.clientX - grab.x
  if (Math.abs(d) > 8) grab.moved = true
  if (grab.moved) { turn = grab.from; turnBy(-d / 160) }
})
stage.addEventListener('pointercancel', () => { grab = null })
stage.addEventListener('click', () => { if (!grab?.moved) setPlaying(!playing); grab = null })
$('prev').addEventListener('click', back)
$('next').addEventListener('click', next)
$('play').addEventListener('click', () => setPlaying(!playing))
$('all').addEventListener('click', close)

/** The glasses give exactly 600 x 600; anything else gets buttons and is scaled to fit. */
function fit(): void {
  const zoom = Math.min(1, innerWidth / 600)
  document.body.style.zoom = String(zoom)
  document.body.style.setProperty('--tall', `${Math.floor(innerHeight / zoom)}px`)
  document.body.classList.toggle('roomy', innerWidth !== 600 || innerHeight !== 600)
}
addEventListener('resize', fit)
addEventListener('hashchange', route)

if ('serviceWorker' in navigator && location.protocol === 'https:' && !import.meta.env.DEV) navigator.serviceWorker.register('sw.js').catch(() => {})

fit()
buildList()
route()
thumbnails()
