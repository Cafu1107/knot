import type { Guide } from './guide'

export type Lang = 'en' | 'tr'

const en = {
  ties: 'Ties', ropes: 'Rope knots', hands: 'Hands-free', handsOn: 'On. Reads each step and moves on', handsOff: 'Off. You change the steps',
  handsSaid: 'Hands-free on', learned: 'Learned', of: (a: number, b: number) => `${a} of ${b}`,
  next: 'Next', again: 'Again', back: 'Back', play: 'Play', pause: 'Pause', all: 'All knots',
  hintGlasses: 'Left, right: steps. Up, down: turn it. Pinch: pause', hintTouch: 'Drag to turn it. Tap to pause', hintMouse: 'Drag to turn it. Click to pause',
  other: 'Türkçe', otherDetail: 'Dili değiştir', voice: 'en-US',
  slow: 'Slow motion', slowOn: 'On. Every move at 60% speed', slowOff: 'Off. Normal speed',
  count: (n: number, t: number) => `${n} of ${t} learned`,
}
type Words = typeof en
const tr: Words = {
  ties: 'Kravatlar', ropes: 'İp düğümleri', hands: 'Eller serbest', handsOn: 'Açık. Adımları okur ve kendisi ilerler', handsOff: 'Kapalı. Adımları sen değiştirirsin',
  handsSaid: 'Eller serbest açık', learned: 'Öğrenildi', of: (a, b) => `${a} / ${b}`,
  next: 'İleri', again: 'Baştan', back: 'Geri', play: 'Oynat', pause: 'Durdur', all: 'Tüm düğümler',
  hintGlasses: 'Sağ, sol: adımlar. Yukarı, aşağı: çevir. Çimdik: durdur', hintTouch: 'Çevirmek için sürükle. Durdurmak için dokun', hintMouse: 'Çevirmek için sürükle. Durdurmak için tıkla',
  other: 'English', otherDetail: 'Change the language', voice: 'tr-TR',
  slow: 'Ağır çekim', slowOn: 'Açık. Her hareket %60 hızda', slowOff: 'Kapalı. Normal hız',
  count: (n, t) => `${n}/${t} öğrenildi`,
}

type Lesson = [name: string, use: string, steps: [title: string, detail: string][]]
const tighten: [string, string][] = [
  ['Boyun halkasından yukarı', 'Arkadan, ucu yukarı itip çıkar'],
  ['Ön bandın arkasından aşağı', 'Ucu içinden geçir, aşağı çek'],
  ['Sık', 'Dar ucu tut, düğümü yukarı kaydır'],
]
const begin = (cm: number): [string, string][] => [
  ['Geniş uç sağında', `Ayna gibi. ${cm} cm daha aşağı sarksın.`],
  ['Dar ucun üstünden geç', 'Geniş uç soluna gider'],
]
const turkish: Record<string, Lesson> = {
  oriental: ['Oriental', 'En küçüğü, kalın kravatlar için', [
    ['Geniş uç sağında, ters', 'Dikiş dışarıda, ayna gibi. Geniş uç dar uçtan epey aşağıda.'],
    ['Dar ucun altından geç', 'Geniş uç soluna gider'],
    ['Önden geç', 'Dar ucun üstünden, sağına'],
    ...tighten,
  ]],
  'four-in-hand': ['Basit düğüm', 'Her gün için kravat düğümü', [
    ...begin(30),
    ['Arkadan dolan', 'Dar ucun altından, yine sağına'],
    ['Önden geç', 'Düğümün üstünden, yine soluna'],
    ...tighten,
  ]],
  pratt: ['Pratt', 'Düzgün ve orta boy, Shelby de denir', [
    ['Geniş uç sağında, ters', 'Dikiş dışarıda, ayna gibi. 30 cm daha aşağı sarksın.'],
    ['Dar ucun altından geç', 'Geniş uç soluna gider'],
    ['Yukarı ve boyun halkasına', 'Önden, arkadan aşağı, sağına çıkar'],
    ['Önden geç', 'Düğümün üstünden, soluna'],
    ...tighten,
  ]],
  'half-windsor': ['Yarım Windsor', 'Daha dolgun, çoğu yakaya uyar', [
    ...begin(35),
    ['Arkadan dolan', 'Dar ucun altından, yine sağına'],
    ['Yukarı ve boyun halkasına', 'Önden, arkadan aşağı, soluna çıkar'],
    ['Önden geç', 'Düğümün üstünden, sağına'],
    ...tighten,
  ]],
  windsor: ['Windsor', 'Geniş ve resmi', [
    ...begin(40),
    ['Boyun halkasından yukarı', 'Arkadan, sonra önüne düşsün'],
    ['Sağa, sonra arkaya', 'Sağında aşağı, arkadan, soluna çıkar'],
    ['Yukarı ve boyun halkasına', 'Önden, arkadan aşağı, sağına çıkar'],
    ['Önden geç', 'Düğümün üstünden, soluna'],
    ...tighten,
  ]],
  'bow-tie': ['Papyon', 'Hazır değil, gerçek papyon', [
    ['Uzun uç sağında', 'Ayna gibi. 4 cm daha aşağı sarksın.'],
    ['Kısa ucun üstünden geç', 'Uzun uç soluna gider'],
    ['Boyun halkasından yukarı', 'Arkadan. Orada bırak'],
    ['Kısa ucu katla', 'Fiyonk gibi, önde yatay dursun'],
    ['Uzun ucu indir', 'Ortanın üstünden dümdüz aşağı'],
    ['Katla, içinden it', 'İlk fiyonkun arkasından, solundan'],
    ['Eşitle', 'Uçlardan değil, katlı yanlardan çek'],
  ]],
  bowline: ['İzbarço', 'Kaymayan bir halka', [
    ['Küçük bir halka yap', 'Serbest uç üstten geçsin'],
    ['Halkadan yukarı', 'Arkadan. Aşağıda büyük bir halka bırak'],
    ['Arkadan dolan', 'Ana ipin arkasından geç'],
    ['Halkadan geri in', 'Çıktığı yoldan geri gir'],
    ['Sık', 'Ucu tut, ana ipi çek'],
  ]],
  'square-knot': ['Camadan bağı', 'Paketin iki ucunu bağlar', [
    ['Sol, sağın üstünden', 'Sonra altından, yukarı'],
    ['Sağ, solun üstünden', 'Aynısı, tersinden'],
    ['Sık', 'Yan yana iki düz halka'],
  ]],
  'two-half-hitches': ['İki yarım kroç', 'İpi bir direğe bağlar', [
    ['Direğin üstünden', 'Önden arkaya, sonra aşağı'],
    ['Önden çaprazla', 'Ana ipin üstünden'],
    ['Arkadan, sonra dışarı', 'Aradaki boşluktan çık'],
    ['Bir kez daha', 'Aynı yönde, hemen altında'],
    ['Sık', 'İki turu da direğe kaydır'],
  ]],
  'taut-line': ['Gergi bağı', 'Ayarlanabilir çadır ipi', [
    ['Direğin etrafından', 'Önden arkaya, sonra aşağı'],
    ['Halkanın içine sar', 'Ana ipin etrafında bir tur'],
    ['Bir daha sar', 'İlkinin üstüne, direğe doğru'],
    ['Altına bir tur', 'Halkanın dışında, aynı yönde'],
    ['Sık', 'Gerginliği ayarlamak için kaydır'],
  ]],
  'clove-hitch': ['Kazık bağı', 'Direğe hızlı bağlama', [
    ['Direğin üstünden', 'Önden arkaya'],
    ['Üstten çaprazla', 'İlk turun üstünden yukarı'],
    ['Dolan, sonra altından', 'Direğin arkasından, çaprazın altından'],
    ['Sık', 'İki ucu da çek'],
  ]],
  'sheet-bend': ['Iskota bağı', 'Farklı iki ipi birleştirir', [
    ['Katın içinden yukarı', 'Arkadan. Kalın ipi katla'],
    ['Arkadan dolan', 'Katın iki kolunun da arkasından'],
    ['Kendi altından', 'Katın üstünden, kendi ipinin altından'],
    ['Sık', 'Katı tut, turuncu ipi çek'],
  ]],
  'figure-eight': ['Sekiz düğümü', 'İpin kayıp çıkmasını önler', [
    ['Halka yap', 'Ana ipin üstünden çaprazla'],
    ['Arkaya geç', 'Onun arkasından dolan'],
    ['Halkadan geçir', 'Önden gir, arkadan çık'],
    ['Sık', 'İki ucu da çek'],
  ]],
}

/** The Turkish lessons as written, for the tests. */
export const turkishLessons: Readonly<Record<string, Lesson>> = turkish
export const allWords = { en, tr } as const

const english = new Map<string, Lesson>()
export let words: Words = en
export let lang: Lang = 'en'

/** Puts every lesson's text into one language; the English is kept to switch back. */
export function setLang(to: Lang, guides: Guide[]): void {
  lang = to
  words = to === 'tr' ? tr : en
  document.documentElement.lang = to
  for (const g of guides) {
    if (!english.has(g.id)) english.set(g.id, [g.name, g.use, g.steps.map((s) => [s.title, s.detail])])
    const [name, use, steps] = (to === 'tr' && turkish[g.id]) || english.get(g.id)!
    g.name = name
    g.use = use
    g.steps.forEach((s, i) => { [s.title, s.detail] = steps[i] ?? [s.title, s.detail] })
  }
}

/** Every lesson must have one Turkish line per step; checked in development. */
export function missing(guides: Guide[]): string[] {
  return guides.filter((g) => turkish[g.id]?.[2].length !== g.steps.length).map((g) => g.id)
}
