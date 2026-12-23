import { choose, options, type Answer } from './choose'
import { draw } from './draw'
import { guides } from './guides'
import type { Guide } from './guide'
import { fill, HEIGHTS, nextHeight, TALL } from './height'
import { lang, missing, setLang, words, type Lang } from './i18n'
import { Renderer } from './render'
import { due, readReviews, watched } from './review'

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
let slow = read('slow') === '1'
const SLOW = 0.6
let height: number | null = HEIGHTS.find((h) => String(h) === read('height')) ?? null
const saved = read('lang')
setLang(saved === 'tr' || saved === 'en' ? saved : (navigator.languages?.[0] ?? navigator.language ?? '').toLowerCase().startsWith('tr') ? 'tr' : 'en', guides)
if (import.meta.env.DEV && missing(guides).length) console.error('Turkish text missing for', missing(guides))
const learned = new Set(read('learned').split(' ').filter(Boolean))
let reviews = readReviews(read('review'), learned, Date.now())
if (learned.size) write('review', JSON.stringify(reviews))

const TURN = 0.6, MOST = 1.2
let turn = 0
let turned = 0
const turnBy = (a: number) => { turn = Math.min(MOST, Math.max(-MOST, turn + a)) }

function say(text: string): void {
  if (!handsFree || !('speechSynthesis' in window)) return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = words.voice
  u.rate = 0.95
  speechSynthesis.speak(u)
}

const list = $('list')
const row = (attrs: string, art: string) => `<button ${attrs}>${art}<span><b></b><small></small></span><svg viewBox="0 0 24 24" role="img"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>`
function buildList(): void {
  let html = row('id="review" hidden', '<i class="tag" aria-hidden="true">↻</i>') + row('id="which"', '<i class="tag" aria-hidden="true">?</i>') + row('id="hands"', '<i class="switch"></i>') + row('id="slow"', '<i class="switch"></i>'), group = ''
  for (const g of guides) {
    if (g.group !== group) html += `<h2 data-group="${group = g.group}"></h2>` + (group === 'Ties' ? row('id="height"', '<i class="tag" aria-hidden="true">cm</i>') : '')
    html += row(`data-id="${g.id}"`, `<canvas width="144" height="144"></canvas>`)
  }
  html += row('id="lang"', '<i class="tag" aria-hidden="true"></i>')
  list.innerHTML = html
  list.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button')
    if (b?.dataset.id) location.hash = b.dataset.id
    else if (b?.id === 'review') location.hash = b.dataset.lesson!
    else if (b?.id === 'which') location.hash = 'which'
    else if (b?.id === 'height') setHeight(1)
    else if (b?.id === 'hands') { handsFree = !handsFree; write('handsfree', handsFree ? '1' : '0'); showHands(); say(words.handsSaid) }
    else if (b?.id === 'slow') { slow = !slow; write('slow', slow ? '1' : '0'); showHands() }
    else if (b?.id === 'lang') { const to: Lang = lang === 'tr' ? 'en' : 'tr'; write('lang', to); setLang(to, guides); label() }
  })
  list.addEventListener('focusin', (e) => (e.target as Element).scrollIntoView({ block: 'center', behavior: 'smooth' }))
  label()
  showLearned()
}
/** All the words on screen, again whenever the language changes. */
function label(): void {
  for (const h of list.querySelectorAll<HTMLElement>('h2')) h.textContent = h.dataset.group === 'Ties' ? words.ties : words.ropes
  for (const b of list.querySelectorAll<HTMLElement>('[data-id]')) {
    const g = guides.find((x) => x.id === b.dataset.id)!
    b.querySelector('b')!.textContent = g.name
    b.querySelector('small')!.textContent = g.use
  }
  for (const svg of list.querySelectorAll('svg')) svg.setAttribute('aria-label', words.learned)
  const l = $('lang')
  l.lang = lang === 'tr' ? 'en' : 'tr'
  l.querySelector('b')!.textContent = words.other
  l.querySelector('i')!.textContent = lang === 'tr' ? 'EN' : 'TR'
  l.querySelector('small')!.textContent = words.otherDetail
  $('which').querySelector('b')!.textContent = words.which
  $('which').querySelector('small')!.textContent = words.whichDetail
  $('height').querySelector('b')!.textContent = words.height
  $('hands').querySelector('b')!.textContent = words.hands
  $('slow').querySelector('b')!.textContent = words.slow
  $('all').textContent = words.all
  $('prev').textContent = words.back
  setPlaying(playing)
  showHands()
  showLearned()
  show()
}
function showLearned(): void {
  for (const b of list.querySelectorAll<HTMLElement>('[data-id]')) b.classList.toggle('learned', learned.has(b.dataset.id!))
  const done = guides.filter((g) => learned.has(g.id)).length
  // The granny knot is there as a mistake; nobody has to remember it.
  const ask = due(reviews, guides.filter((g) => g.id !== 'granny').map((g) => g.id), Date.now()), card = $('review')
  card.hidden = !ask
  if (ask) {
    card.dataset.lesson = ask.id
    card.querySelector('b')!.textContent = words.remember(guides.find((g) => g.id === ask.id)!.name)
    card.querySelector('small')!.textContent = words.rememberDetail(ask.days)
  }
  $('done').textContent = done ? words.count(done, guides.length) : ''
}
function showHands(): void {
  const b = $('hands'), s = $('slow')
  b.setAttribute('aria-pressed', String(handsFree))
  b.querySelector('small')!.textContent = handsFree ? words.handsOn : words.handsOff
  s.setAttribute('aria-pressed', String(slow))
  s.querySelector('small')!.textContent = slow ? words.slowOn : words.slowOff
  $('height').querySelector('small')!.textContent = height ? words.heightOn(height, Math.round(height / 2.54)) : words.heightOff
}
function setHeight(by: 1 | -1): void {
  height = nextHeight(height, by)
  write('height', height ? String(height) : '')
  showHands()
}

/** "Which knot?": the answers so far decide what is on screen. */
let answers: Answer[] = []
let asking = false
const picks = $('answers')
function ask(): void {
  const next = choose(answers)
  const many = Array.isArray(next)
  $('question').textContent = many ? (next.length > 1 ? words.suggestedMany : words.suggested) : words.questions[next]
  picks.classList.toggle('many', !many && options[next].length > 4)
  picks.innerHTML = many
    ? next.map((id) => row(`data-id="${id}"`, '<canvas width="144" height="144"></canvas>')).join('') + (next[0] === 'windsor' && (height ?? 0) >= TALL ? '<p></p>' : '') + row('data-restart', '<i class="tag" aria-hidden="true">?</i>')
    : options[next].map((a) => row(`data-answer="${a}"`, '')).join('')
  const put = (b: Element, name: string, detail: string) => { b.querySelector('b')!.textContent = name; b.querySelector('small')!.textContent = detail }
  for (const b of picks.querySelectorAll<HTMLElement>('button')) {
    const { id, answer } = b.dataset
    if (answer) put(b, ...words.answers[answer as Answer])
    else if (id) {
      const g = guides.find((x) => x.id === id)!
      put(b, g.name, g.use)
      picture(g, b.querySelector('canvas')!)
    } else put(b, words.restart, words.whichDetail)
  }
  const note = picks.querySelector('p')
  if (note) note.textContent = words.tall
  picks.querySelector('button')!.focus({ preventScroll: true })
  say([$('question').textContent, ...[...picks.querySelectorAll('[data-id] b, [data-answer] b')].map((b) => b.textContent)].join('. '))
}
picks.addEventListener('click', (e) => {
  const b = (e.target as Element).closest('button')
  if (!b) return
  if (b.dataset.id) { location.hash = b.dataset.id; return }
  answers = b.dataset.answer ? [...answers, b.dataset.answer as Answer] : []
  ask()
})
function picture(g: Guide, to: HTMLCanvasElement): void {
  const s = g.steps[g.steps.length - 1]
  draw(renderer, s.scene(1), g.group === 'Ties' ? [5.6, 1] : [8.5, s.camera[1] * 0.75], -0.12)
  to.getContext('2d')!.drawImage(canvas, 0, 0, 144, 144)
}
/** Small pictures of the finished knots, drawn once by the same renderer. */
function thumbnails(): void {
  const buttons = [...list.querySelectorAll<HTMLElement>('[data-id]')]
  const one = () => {
    const b = buttons.shift()
    if (!b || guide) { if (b) buttons.unshift(b); return b && setTimeout(one, 400) }
    picture(guides.find((x) => x.id === b.dataset.id)!, b.querySelector('canvas')!)
    requestAnimationFrame(one)
  }
  one()
}

const progress = $('progress')
function show(): void {
  if (!guide) return
  const s = guide.steps[step]
  $('title').textContent = s.title
  const detail = fill(s.detail, s.hang, height)
  $('detail').textContent = detail
  $('count').textContent = words.of(step + 1, guide.steps.length)
  progress.querySelectorAll('li').forEach((li, i) => { li.className = i === step ? 'now' : i < step ? 'done' : '' })
  $('name').textContent = guide.name
  $('next').textContent = step === guide.steps.length - 1 ? words.again : words.next
  say(`${s.title}. ${detail}`)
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
  if (on && guide && clock >= HOLD_BEFORE + guide.steps[step].seconds + HOLD_AFTER) clock = 0
  $('play').textContent = on ? words.pause : words.play
  document.body.classList.toggle('still', !on)
}

let opened = ''
/** This visit has already counted as watching the lesson to its end */
let finished = false
function route(): void {
  const g = guides.find((x) => x.id === location.hash.slice(1)) ?? null
  const was = opened
  guide = g
  opened = g?.id ?? ''
  const which = !g && location.hash === '#which'
  document.body.classList.toggle('guide', !!g)
  document.body.classList.toggle('asking', which)
  if (g) {
    $('name').textContent = g.name
    progress.replaceChildren(...g.steps.map(() => document.createElement('li')))
    cam = [...g.steps[0].camera]
    turn = turned = 0
    finished = false
    hint()
    ;(document.activeElement as HTMLElement | null)?.blur()
    go(Number(params.get('step') ?? 1) - 1)
    last = performance.now()
    schedule()
  } else if (which) {
    if (!was) answers = []
    asking = true
    ask()
  } else {
    if ('speechSynthesis' in window) speechSynthesis.cancel()
    showLearned()
    const b = asking && !was && !answers.length ? $('which') : !was && !$('review').hidden ? $('review') : list.querySelector<HTMLElement>(`[data-id="${was || guides[0].id}"]`)!
    asking = false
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
  h.textContent = !document.body.classList.contains('roomy') ? words.hintGlasses
    : matchMedia('(pointer: coarse)').matches ? words.hintTouch : words.hintMouse
  h.classList.add('on')
  setTimeout(() => h.classList.remove('on'), 6000)
}
/** One step back: from a suggested lesson to the suggestions, from a question to the one before it. */
const close = () => {
  if (guide) location.hash = asking && answers.length ? 'which' : ''
  else if (answers.length) { answers = answers.slice(0, -1); ask() }
  else location.hash = ''
}

const calm = matchMedia('(prefers-reduced-motion: reduce)')
const ease = (t: number) => t * t * (3 - 2 * t)
let queued = 0
function frame(now: number): void {
  if (!guide) return
  const dt = Math.min(0.1, Math.max(0, now - last) / 1000)
  last = now
  const s = guide.steps[step], total = HOLD_BEFORE + s.seconds + HOLD_AFTER
  if (playing) clock += dt * (slow ? SLOW : 1)
  if (clock >= total) {
    if (step === guide.steps.length - 1 && !finished) {
      finished = true
      learned.add(guide.id)
      write('learned', [...learned].join(' '))
      reviews = watched(reviews, guide.id, Date.now())
      write('review', JSON.stringify(reviews))
    }
    // With reduced motion a move plays once and rests on its last frame. Hands-free still has to move on.
    if (calm.matches && !handsFree) setPlaying(false)
    else clock = 0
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
    const here = document.body.classList.contains('asking') ? picks : list
    if (here === picks && (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'ArrowLeft')) { e.preventDefault(); return close() }
    if (document.activeElement?.id === 'height' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); return setHeight(e.key === 'ArrowRight' ? 1 : -1) }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    const all = [...here.querySelectorAll<HTMLButtonElement>('button:not([hidden])')], i = all.indexOf(document.activeElement as HTMLButtonElement)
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
$('prev').addEventListener('click', () => guide ? back() : close())
$('next').addEventListener('click', next)
$('play').addEventListener('click', () => setPlaying(!playing))
$('all').addEventListener('click', () => { answers = []; close() })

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
