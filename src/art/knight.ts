import { light, outline } from './mage'
import { nib, patch, radial, shaded, softFilter, type RigArt } from './rig'

// An empty suit of armour that the meadow has grown over. Light comes from the upper right, shadows fall to the lower left.
// Without any turning it stands in its shield stance.
const INK = { steel: '#3f4250', far: '#474a58', rust: '#5e3022', cloth: '#1f4a58', moss: '#335c36', petal: '#8a4a5c', wood: '#4a2c26', glow: '#a3541c' }
const SHADE = { steel: '#46597a', cloth: '#1f5468', rust: '#7e3a22' }

type Point = [number, number]
type Tone = 'steel' | 'far'

const n = (v: number) => v.toFixed(1)
const blur = (id: string, size: number) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${size}"/></filter>`
const at = (x: number, y: number, turn: number, body: string, size = 1) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${body}</g>`
const SUN = 'cx="0.72" cy="0.18" r="0.95"'

const defs = [
  softFilter(8),
  blur('haze', 9),
  blur('blend', 5),
  radial('steel', [[0, '#fbf5e6'], [0.35, '#dddbcf'], [0.7, '#b3b9b6'], [1, '#8d979e']], SUN),
  radial('far', [[0, '#e0dccf'], [0.4, '#c0c2bb'], [0.75, '#9da5a6'], [1, '#7f8a93']], SUN),
  light('blade', [-28, 0, 28, 0], [[0, '#a9b5ba'], [0.48, '#cfd6d3'], [0.52, '#f7f7ee'], [1, '#dfe3dc']]),
  light('dark', [0, 160, 0, 300], [[0, '#1d2440'], [1, '#3a3c5c']]),
  light('mail', [0, 0, 1, 0], [[0, '#4c5268'], [0.6, '#737c8f'], [1, '#5d6579']]).replace('gradientUnits="userSpaceOnUse" ', ''),
  light('lining', [380, 0, 800, 0], [[0, '#2b6373'], [0.6, '#377786'], [1, '#4a8f98']]),
  light('cloth', [420, 800, 560, 560], [[0, '#4d929b'], [0.5, '#6db2b3'], [1, '#93cfc6']]),
  light('capeOut', [700, 840, 790, 480], [[0, '#5a9fa6'], [1, '#8ccac3']]),
  light('field', [-130, 160, 140, -190], [[0, '#3f8794'], [0.5, '#62aab0'], [1, '#93d0c8']]),
  light('gold', [0, 0, 0, 1], [[0, '#ffeeb0'], [0.55, '#f0c564'], [1, '#d29440']]).replace('gradientUnits="userSpaceOnUse" ', ''),
  light('leather', [0, 0, 0, 1], [[0, '#a8704c'], [1, '#754631']]).replace('gradientUnits="userSpaceOnUse" ', ''),
  radial('leaf', [[0, '#cbe26a'], [0.6, '#8dbb4a'], [1, '#649641']], SUN),
  radial('halo', [[0, '#ffe08a', 0.85], [0.5, '#ffbe4a', 0.35], [1, '#ffae3a', 0]]),
  radial('eye', [[0, '#ffffff'], [0.45, '#fff4bf'], [1, '#ffc545']]),
  radial('core', [[0, '#ffffff'], [0.35, '#fff3b8'], [0.7, '#ffc443'], [1, '#f08a24']]),
].join('')

// ---------------------------------------------------------------- metal

let seed = 7
const chance = () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

/** Eaten patch of rust with loose specks around it. Always the same, because the numbers start from a fixed seed. */
function rust(x: number, y: number, w: number, h: number, opacity = 0.95): string {
  const wobble = Array.from({ length: 11 }, () => 0.72 + chance() * 0.5)
  const blob = (k: number, dx = 0, dy = 0) => outline(wobble.map((r, i) => {
    const a = (i / wobble.length) * Math.PI * 2
    return `${n(x + dx + Math.cos(a) * w * r * k)},${n(y + dy + Math.sin(a) * h * r * k)}`
  }).join(' '))
  const specks = Array.from({ length: 5 }, () => {
    const a = chance() * Math.PI * 2
    const far = 1.35 + chance() * 0.45
    return `<circle cx="${n(x + Math.cos(a) * w * far)}" cy="${n(y + Math.sin(a) * h * far)}" r="${n(1.8 + chance() * 2.4)}"/>`
  }).join('')
  return `<g opacity="${opacity}"><path d="${blob(1.2)}" fill="#dc9a60" opacity=".6"/><path d="${blob(0.95)}" fill="#c9793f"/><path d="${blob(0.6, -2, 3)}" fill="#a2532b" opacity=".85"/><g fill="#c07038">${specks}</g></g>`
}

/** Paint that has come off the steel below it. */
function chipped(x: number, y: number, w: number, h: number): string {
  const d = outline(Array.from({ length: 12 }, (_, i) => {
    const [a, r] = [(i / 12) * Math.PI * 2, i % 2 ? 0.95 + chance() * 0.35 : 0.5 + chance() * 0.3]
    return `${n(x + Math.cos(a) * w * r)},${n(y + Math.sin(a) * h * r)}!`
  }).join(' '))
  return `<path d="${d}" fill="${SHADE.cloth}" opacity=".6" transform="translate(2 -3)"/><path d="${d}" fill="#cfd3cb"/>`
}

/** Rust that rain washed down. */
const drip = (x: number, y: number, length: number, w = 4) => nib([x, y], [x - 1, y + length / 2], [x - 2, y + length], w, '#b8683a', 0.65)

const rivet = (x: number, y: number, r = 6) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#cf9258" stroke="${INK.rust}" stroke-width="3"/><circle cx="${x + r * 0.25}" cy="${y - r * 0.3}" r="${n(r * 0.35)}" fill="#ffe6bd"/>`

/** Rolled edge of a plate, brown with age. */
const rim = (d: string, w = 9) =>
  `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="${INK.rust}" stroke-width="${w + 7}"/><path d="${d}" stroke="#c47c46" stroke-width="${w}"/><path d="${d}" stroke="#f5cc98" stroke-width="${n(w * 0.32)}" transform="translate(1.5 -2)"/></g>`

/** Plate of armour: dark along its lower left, bright along its upper right. */
const plate = (d: string, inside = '', tone: Tone = 'steel') =>
  shaded(d, `url(#${tone})`, INK[tone], `
    <path d="${d}" fill="none" stroke="#c8692c" stroke-width="32" opacity=".46" transform="translate(4 -6)" filter="url(#blend)"/>
    <path d="${d}" fill="none" stroke="${SHADE.steel}" stroke-width="22" opacity=".36" transform="translate(5 -7)"/>
    <path d="${d}" fill="none" stroke="#fffdf4" stroke-width="7" opacity="${tone === 'steel' ? 0.85 : 0.55}" transform="translate(-4 5)"/>${inside}`, 5.5)

/** Sleeve of chain mail that shows between the plates. */
const mail = (d: string) => {
  const rings = `<g fill="none" stroke="#a9b2bd" stroke-width="2.4" opacity=".55">${Array.from({ length: 26 }, (_, i) => `<path d="M-200 ${-200 + i * 16} h400" stroke-dasharray="7 6" stroke-dashoffset="${i % 2 ? 6 : 0}"/>`).join('')}</g>`
  return shaded(d, 'url(#mail)', INK.steel, rings, 5)
}

const dent = (x: number, y: number, s = 1, turn = 0) =>
  at(x, y, turn, `<path d="M-15 1 Q-4 -10 13 -4 Q8 8 -6 8Z" fill="${SHADE.steel}" opacity=".4"/>${nib([-13, 5], [0, 14], [14, -1], 2.4, '#fffdf4', 0.9)}`, s)

const scratch = (a: Point, b: Point, w = 2.4) => `${nib([a[0] - 2, a[1] + 3], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 3], [b[0] - 2, b[1] + 3], w, '#fffdf4', 0.8)}${nib(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, w, SHADE.steel, 0.7)}`

// ---------------------------------------------------------------- plants

const leaf = (x: number, y: number, turn: number, size = 1) =>
  at(x, y, turn, `<path d="M0 0 C6 -13 24 -15 36 0 C24 12 8 11 0 0Z" fill="url(#leaf)" stroke="${INK.moss}" stroke-width="${n(4 / size)}" stroke-linejoin="round"/><path d="M3 1 C12 9 24 9 34 0 Q18 3 3 1Z" fill="#4f8340" opacity=".55"/>${nib([3, 0], [16, -2], [30, 0], 1.6, INK.moss, 0.7)}`, size)

const vine = (d: string, leaves: [number, number, number, number?][], w = 5) =>
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${INK.moss}" stroke-width="${w + 6}"/><path d="${d}" stroke="#7da645" stroke-width="${w}"/><path d="${d}" stroke="#cbe07a" stroke-width="${n(w * 0.35)}" transform="translate(1 -1.5)"/></g>${leaves.map((l) => leaf(...l)).join('')}`

const flower = (x: number, y: number, r: number, color: string, shade: string) =>
  at(x, y, 0, `<g fill="${color}" stroke="${INK.petal}" stroke-width="${n(32 / r)}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-7" rx="5.2" ry="6" transform="rotate(${a + 10})"/>`).join('')}</g>
  <g fill="${shade}" opacity=".7">${[144, 216].map((a) => `<ellipse cx="0" cy="-6" rx="3" ry="4" transform="rotate(${a + 10})"/>`).join('')}</g><circle r="3.6" fill="#ffd25e" stroke="#a8702c" stroke-width="${n(24 / r)}"/>`, r / 10)

const daisy = (x: number, y: number, r: number, turn = 0, squash = 0.82) => {
  const petals = Array.from({ length: 11 }, (_, i) => (i * 360) / 11)
  return `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${r / 10} ${(r * squash) / 10})"><g fill="#ffffff" stroke="${INK.petal}" stroke-width="${n(28 / r)}">${petals.map((a) => `<path d="M0 -2 C-3.4 -5 -2.6 -10 0 -10 C2.6 -10 3.4 -5 0 -2Z" transform="rotate(${n(a)})"/>`).join('')}</g>
  <g fill="#b9c3e6" opacity=".6">${petals.slice(4, 8).map((a) => `<path d="M0 -3 C-2 -5 -1.6 -8.4 0 -8.4 C1.6 -8.4 2 -5 0 -3Z" transform="rotate(${n(a)})"/>`).join('')}</g><circle r="3.5" fill="#ffcf4d" stroke="#a8702c" stroke-width="${n(24 / r)}"/><circle cx=".9" cy="-1.1" r="1.1" fill="#fff3b0"/></g>`
}

const grass = (x: number, y: number, tips: [number, number, number][]) =>
  tips.map(([dx, dy, w]) => {
    const r = x + dx * 0.16
    const sides = `M${n(r - w)} ${y} Q${n(r - w + dx * 0.1)} ${n(y + dy * 0.6)} ${x + dx} ${y + dy} Q${n(r + w + dx * 0.35)} ${n(y + dy * 0.5)} ${n(r + w)} ${y}`
    return `<path d="${sides} Q${n(r)} ${y + 10} ${n(r - w)} ${y}Z" fill="url(#leaf)"/><path d="${sides}" fill="none" stroke="${INK.moss}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`
  }).join('')

/** Closed shape with a lump between every two points, which run clockwise. */
function lumps(points: string): string {
  const spots = points.split(' ').map((p) => p.split(',').map(Number) as Point)
  return `M${spots[0].join(' ')}${spots.map(([x, y], i) => {
    const [nx, ny] = spots[(i + 1) % spots.length]
    const [dx, dy] = [nx - x, ny - y]
    const rise = Math.min(0.5, 14 / Math.hypot(dx, dy))
    const out = (t: number) => `${n(x + dx * t + dy * rise)} ${n(y + dy * t - dx * rise)}`
    return `C${out(0.1)} ${out(0.9)} ${nx} ${ny}`
  }).join('')}Z`
}

const under = (points: string) => `<path d="${lumps(points)}" fill="${SHADE.steel}" opacity=".45" transform="translate(-6 10)"/>`
const moss = (points: string, tufts: Point[]) => {
  const d = lumps(points)
  return shaded(d, '#5b8d3f', INK.moss, `<path d="${d}" fill="url(#leaf)" transform="translate(4 -8)"/>
    ${tufts.map(([x, y], i) => `<path d="M${x - 8} ${y + 2} Q${x} ${y - 8} ${x + 8} ${y + 1} Q${x} ${y - 2} ${x - 8} ${y + 2}Z" fill="${i % 3 === 1 ? '#4f8340' : '#e2f090'}" opacity=".8"/>`).join('')}`, 5)
}

// ---------------------------------------------------------------- legs

function leg(tone: Tone, growth: string): string {
  return `
    ${mail(outline('546,610! 656,610! 664,700 656,770 640,810! 580,810! 562,760 552,700'))}
    ${plate(outline('544,630! 662,630! 674,690 664,744! 612,760 560,744! 546,694'), rust(556, 732, 26, 16) + dent(626, 684, 0.9, -10), tone)}
    ${plate(outline('654,924! 674,954 672,1000! 512,1000! 500,986 518,964 564,946 592,924!'), `
      ${nib([560, 946], [580, 966], [584, 1002], 3, INK[tone], 0.9)}${nib([594, 932], [616, 956], [620, 1002], 3, INK[tone], 0.9)}${nib([530, 960], [542, 978], [544, 1002], 2.6, INK[tone], 0.9)}${rust(530, 998, 30, 10)}${rust(664, 990, 18, 18)}`, tone)}
    ${plate(outline('572,780! 664,780! 680,826 670,888 656,944! 586,944! 572,884 564,826'), `
      ${patch('M560 760 H690 V804 Q620 824 560 802Z', SHADE.steel, 0.4)}${nib([604, 806], [592, 880], [606, 940], 4, SHADE.steel, 0.5)}${nib([612, 808], [602, 880], [614, 938], 3, '#fffdf4', 0.8)}
      ${rust(666, 922, 22, 26)}${rust(576, 872, 12, 28, 0.85)}`, tone)}
    ${rim('M585 938 Q620 950 657 938', 8)}
    ${growth}
    ${plate(outline('614,718 654,728 680,758 670,792 638,810 612,818! 582,804 560,778 564,744 590,724'), `${rust(576, 798, 24, 14)}${nib([606, 724], [590, 766], [612, 814], 3.5, SHADE.steel, 0.55)}${nib([616, 726], [602, 766], [620, 810], 3, '#fffdf4', 0.9)}`, tone)}
    ${rivet(655, 766, 7)}`
}

// ---------------------------------------------------------------- torso

const CUIRASS = outline('376,330 404,306 470,298 560,300 622,312 652,344 664,400 654,470 626,540! 560,560 480,562 416,550 384,528! 362,462 354,392')
const LAMES = [
  outline('376,600! 440,618 540,620 648,602! 660,650! 560,668 460,668 362,646!'),
  outline('384,564! 440,580 540,582 640,566! 652,610! 560,628 460,628 370,606!'),
  outline('390,530! 440,546 540,546 630,532! 642,574! 560,590 460,590 378,568!'),
]

/** The steel has burst here; light shines out when the shield is away. */
const BURST: Point[] = [[470, 398], [478, 420], [500, 408], [504, 432], [536, 436], [514, 456], [524, 486], [500, 482], [486, 520], [474, 488], [446, 494], [454, 468], [428, 450], [456, 440], [450, 412]]
const CRACKS = 'M470 402 L480 376 L468 356 L474 336 M532 437 L560 446 L574 436 L596 444 M486 514 L494 530 L486 546 M432 451 L410 446 L394 454 M522 482 L544 500 L548 518 M450 414 L434 398'

// ---------------------------------------------------------------- head

const HELM = outline('392,272! 378,226 378,170 394,126 432,94 482,84 530,96 562,130 576,178 580,226 596,270! 552,290 502,300 466,306 434,318! 408,298')
const VISOR = 'M396 178 C410 172 420 172 432 175 C456 168 492 170 526 186 C531 202 524 219 511 227 C488 228 468 226 456 232 C450 254 449 282 450 311'
const VISOR_FAR = 'M424 311 C424 284 423 254 419 233 C410 226 403 226 398 227 C393 210 393 194 396 178'
const COMB = outline('420,184! 418,146 430,110 456,84 494,72 524,80 540,100! 520,96 494,96 464,110 446,140 440,184!')
const NOSE = outline('418,168! 443,168! 442,220 433,246! 420,222')

/** The head and everything on it, a little smaller around the neck. */
const small = (body: string) => `<g transform="translate(48 30) scale(.9)">${body}</g>`

const eyes = (far: string, near: string) => `<ellipse cx="410" cy="202" rx="24" ry="28" fill="url(#halo)"/><ellipse cx="482" cy="204" rx="48" ry="34" fill="url(#halo)"/>
  ${[far, near].map((d) => `<path d="${d}" fill="url(#eye)" stroke="${INK.glow}" stroke-width="3" stroke-linejoin="round"/>`).join('')}`

/** Eyes pressed shut: the light only comes through as thin lines. */
const squint = (...lines: string[]) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="410" cy="204" rx="22" ry="24" fill="url(#halo)"/><ellipse cx="482" cy="204" rx="44" ry="28" fill="url(#halo)"/>
  ${lines.map((d) => `<path d="${d}" stroke="${INK.glow}" stroke-width="12"/><path d="${d}" stroke="#ffd257" stroke-width="7"/><path d="${d}" stroke="#fffbe6" stroke-width="3"/>`).join('')}</g>`

// ---------------------------------------------------------------- shield

const KITE = 'M-132 -172 C-80 -204 70 -208 138 -176 C150 -56 122 92 4 218 C-112 100 -146 -52 -132 -172Z'
const FIELD = 'M-108 -152 C-66 -178 58 -180 114 -154 C122 -52 98 72 3 180 C-92 78 -118 -48 -108 -152Z'

const sun = (r: number, rays: number) => Array.from({ length: rays }, (_, i) => {
  const a = (i / rays) * Math.PI * 2 - Math.PI / 2
  const [long, wide] = i % 2 ? [r * 1.55, 0.13] : [r * 2.05, 0.17]
  const p = (radius: number, turn: number) => `${n(Math.cos(a + turn) * radius)} ${n(Math.sin(a + turn) * radius)}`
  return `M${p(r * 1.18, -wide)}L${p(long, 0)}L${p(r * 1.18, wide)}Z`
}).join('')

const SHIELD = `
  ${shaded(KITE, 'url(#steel)', INK.steel, `
    <path d="${KITE}" fill="none" stroke="${SHADE.steel}" stroke-width="30" opacity=".35" transform="translate(5 -8)"/><path d="${KITE}" fill="none" stroke="#fffdf4" stroke-width="7" opacity=".9" transform="translate(-4 5)"/>
    ${rust(-128, -60, 14, 34)}${rust(6, 206, 30, 22)}${rust(120, -176, 28, 14)}${rust(104, 60, 14, 30)}${rust(-70, 110, 20, 20)}`, 6)}
  ${shaded(FIELD, 'url(#field)', INK.cloth, `
    ${patch('M-4 -190 C-14 -60 -12 80 3 190 L-140 190 V-190Z', SHADE.cloth, 0.34)}
    <path d="${FIELD}" fill="none" stroke="${SHADE.cloth}" stroke-width="14" opacity=".45" transform="translate(-3 6)"/>
    <g transform="translate(0 -36)"><path d="${sun(38, 16)}" fill="url(#gold)" stroke="#8a5a2c" stroke-width="3.5" stroke-linejoin="round"/>
      <circle r="38" fill="url(#gold)" stroke="#8a5a2c" stroke-width="4"/><circle r="25" fill="none" stroke="#b67a34" stroke-width="3.5"/>${nib([10, -30], [28, -20], [30, 4], 4, '#fffbe2', 0.9)}</g>
    ${patch('M-4 -190 C-14 -60 -12 80 3 190 L-140 190 V-190Z', SHADE.cloth, 0.2)}
    ${chipped(-106, -70, 14, 30)}${chipped(66, -156, 30, 10)}${chipped(72, 84, 10, 24)}${chipped(-46, 116, 9, 16)}
    ${scratch([52, -128], [92, -92], 3)}${scratch([-52, 60], [-14, 104], 3)}${scratch([-34, 58], [-8, 88], 2.4)}`, 4.5)}
  ${[[-119, -112], [-116, -10], [-84, 84], [-40, 146], [48, 140], [92, 70], [126, -20], [130, -110], [0, -190], [-66, -182]].map(([x, y]) => rivet(x, y, 6)).join('')}
  ${vine('M152 -96 C132 -120 128 -150 92 -160 C64 -168 52 -150 30 -166 C16 -178 6 -196 -18 -190', [[134, -124, 30, 0.9], [96, -160, 80, 0.9], [112, -154, -60, 1], [50, -156, 100, 0.8], [36, -164, -70, 0.9], [-14, -190, 190, 0.95], [2, -188, -40, 0.7]])}
  ${flower(74, -168, 17, '#ffffff', '#c9d2ea')}${flower(138, -96, 14, '#ffb9c9', '#e87f9f')}`

// ---------------------------------------------------------------- sword

const SWORD = `
  ${shaded('M-29 56 L-30 176 L-24 184 L-30 194 L-29 330 Q-27 396 0 442 Q27 396 29 330 L30 262 L23 252 L30 244 L29 56Z', 'url(#blade)', INK.steel, `
    ${patch('M-34 50 H0 V450 H-34Z', SHADE.steel, 0.2)}
    <path d="M-8 60 L-6 290 Q0 312 6 290 L8 60Z" fill="${SHADE.steel}" opacity=".45"/>${nib([9, 64], [9, 180], [4, 296], 2.4, '#ffffff', 0.9)}
    ${rust(-28, 132, 12, 34)}${rust(30, 204, 10, 26)}${rust(-26, 296, 14, 26)}${rust(0, 72, 28, 14)}${rust(18, 372, 10, 16)}
    ${nib([20, 270], [22, 310], [6, 408], 3, '#ffffff', 0.95)}`, 5.5)}
  ${shaded('M-11 -72 H11 V50 H-11Z', 'url(#leather)', INK.wood, '', 5)}
  ${shaded('M-24 42 L-70 45 C-74 34 -96 34 -98 50 C-97 66 -76 68 -70 59 L-24 64 L0 78 L24 64 L70 59 C76 68 97 66 98 50 C96 34 74 34 70 45 L24 42 L0 34Z', 'url(#gold)', INK.rust, `${patch('M-110 54 L0 58 L110 52 V84 H-110Z', SHADE.rust, 0.42)}${rust(-84, 56, 14, 10)}${rust(44, 58, 16, 6)}${nib([26, 46], [48, 48], [70, 48], 2.5, '#fffbe2', 0.9)}`, 5)}
  <circle cx="0" cy="55" r="11" fill="#6db2b3" stroke="${INK.rust}" stroke-width="3.5"/><circle cx="4" cy="51" r="3.2" fill="#fff"/>
  <circle cx="0" cy="-80" r="18" fill="url(#gold)" stroke="${INK.rust}" stroke-width="5"/><circle cx="0" cy="-80" r="8" fill="#c98a45" stroke="${INK.rust}" stroke-width="3"/>
  ${vine('M-52 62 C-36 92 -14 78 4 98 C24 118 14 140 -10 146', [[-30, 82, 130, 0.75], [12, 106, 10, 0.85], [-10, 146, 160, 0.85]], 4)}`

// ---------------------------------------------------------------- arms: drawn hanging down from the joint

const upperArm = (tone: Tone) => `
  ${mail('M-32 -20 Q-32 -46 0 -46 Q32 -46 32 -20 L30 170 Q28 196 0 196 Q-28 196 -30 170Z')}
  ${plate(outline('-40,84! 40,84! 42,136! 0,148 -42,136!'), rust(-32, 134, 20, 12), tone)}
  ${plate(outline('-44,30! 44,30! 44,84! 0,96 -44,84!'), rust(34, 82, 18, 12), tone)}`

const foreArm = 'M-28 0 Q-30 -30 0 -30 Q30 -30 28 0 L24 150 Q0 162 -24 150Z'

/** Armour of the lower arm with a closed fist. It lies over the grip, so the hand holds on however the sword turns. */
const vambrace = (tone: Tone) => `
  ${plate(outline('-34,122! 34,122! 47,150 47,182! 0,190 -47,182! -47,150'), '', tone)}
  ${[-36, -12, 12, 36].map((x, i) => plate(outline(`${x - 12},176 ${x},171 ${x + 12},176 ${x + 13},204 ${x + 8},217 ${x - 8},217 ${x - 13},204`), i > 1 ? rust(x + 4, 214, 12, 7) : '', tone)).join('')}
  ${plate(outline('-52,164 -40,160 -20,176 6,184 14,195 6,206 -18,206 -42,198 -54,182'), nib([-22, 178], [-28, 190], [-22, 204], 2.5, SHADE.steel, 0.7), tone)}
  ${plate(outline('-36,24! 36,24! 38,70 47,128! 0,142 -47,128! -38,70'), `${nib([8, 40], [16, 80], [14, 130], 5, '#fffdf4', 0.85)}${rust(-38, 116, 20, 20)}${rust(36, 60, 12, 16)}`, tone)}
  ${rim('M-46 126 Q0 144 46 126', 8)}
  ${plate(outline('0,-44 30,-38 50,-10 46,18 24,38 0,42 -26,38 -46,16 -46,-16 -26,-38'), `${rust(-28, 26, 22, 12)}${nib([-4, -40], [10, 0], [-2, 40], 3.5, SHADE.steel, 0.5)}`, tone)}
  ${rivet(4, 0, 8)}`

const PAULDRON_R = {
  low: outline('590,408! 640,430 700,430 756,404! 764,446! 706,472 640,470 588,446!'),
  mid: outline('574,372! 640,396 710,394 764,366! 772,414! 712,440 636,440 578,414!'),
  top: outline('566,386! 556,346 572,306 614,280 668,276 722,298 758,338 770,382! 712,408 636,410'),
}
const MOSS_R = '594,300 612,280 642,268 676,268 708,280 736,302 754,330 744,344 728,332 712,340 700,318 680,322 668,306 646,314 634,300 612,312'

export const knightArt: RigArt = {
  textureScale: 0.5,
  origin: [490, 1000],
  defs,
  parts: [
    {
      name: 'cape', box: [370, 300, 470, 560], pivot: [570, 340],
      svg: `
        ${shaded(outline('420,320! 640,314! 716,390 764,520 792,660 822,806! 786,786 768,828! 730,798 700,842! 664,806 636,820! 600,770 560,764! 510,750 470,756! 440,740 410,750! 410,600'), 'url(#lining)', INK.cloth, `
          ${patch('M380 300 H640 C600 480 600 680 620 860 H380Z', SHADE.cloth, 0.45)}${patch('M664 400 C690 560 690 700 676 860 L736 860 C740 700 720 540 676 400Z', SHADE.cloth, 0.4)}
          ${nib([650, 400], [672, 600], [664, 802], 4, INK.cloth, 0.6)}${nib([700, 440], [738, 620], [732, 794], 4, INK.cloth, 0.55)}`, 6)}
        ${shaded(outline('690,340! 744,440 784,560 806,680 822,806! 786,786 770,824! 770,700 750,560 712,430'), 'url(#capeOut)', INK.cloth, `${patch('M680 330 C740 480 776 640 764 830 L740 830 L680 400Z', SHADE.cloth, 0.45)}
          <path d="M700 340 C772 470 806 640 812 806" fill="none" stroke="#e6d6a0" stroke-width="7" opacity=".85"/>`, 5.5)}`,
    },
    {
      name: 'legL', box: [250, 590, 290, 420], pivot: [430, 640],
      svg: `<g transform="matrix(1 0 -0.13 1 -92 -12)">${leg('far', vine('M564 868 C590 892 640 878 674 852', [[596, 882, 100, 0.8], [640, 874, -40, 0.85]], 4))}</g>`,
    },
    {
      name: 'legR', box: [484, 596, 230, 424], pivot: [604, 640],
      svg: leg('steel', vine('M644 994 C692 966 644 932 606 916 C560 898 560 874 600 866 C652 856 694 850 668 814', [[668, 960, -15, 0.9], [586, 908, 150, 0.9], [572, 884, 220, 0.8], [640, 858, 60, 0.85], [676, 832, -30, 0.9]])),
    },
    {
      name: 'body', box: [330, 230, 370, 540], pivot: [500, 640],
      svg: `
        ${plate(outline('372,628! 474,640! 476,690 456,722! 404,728 366,700! 362,660'), `${rust(384, 712, 26, 14)}${rivet(396, 660)}`, 'far')}
        ${plate(outline('546,642! 660,626! 676,672 668,714! 610,740 560,728! 546,690'), `${rust(576, 726, 30, 12)}${rust(664, 672, 12, 24)}`)}
        ${LAMES.map((d, i) => plate(d, `${rust([640, 384, 620][i], [646, 612, 582][i], 26, 12)}${i ? drip(600, 582, 30) : ''}`)).join('')}
        ${plate(CUIRASS, `
          ${patch('M456 290 C440 370 444 470 462 570 L330 570 V290Z', SHADE.steel, 0.3)}
          ${patch('M600 290 C592 380 640 430 700 440 L700 290Z', SHADE.steel, 0.42)}
          ${patch('M380 290 H620 V318 Q500 368 380 322Z', SHADE.steel, 0.42)}
          ${nib([458, 340], [446, 450], [464, 556], 4, SHADE.steel, 0.6)}${nib([466, 340], [456, 450], [472, 554], 3.5, '#fffdf4', 0.9)}
          ${nib([596, 470], [620, 500], [608, 536], 5, '#fffdf4', 0.7)}
          ${rust(392, 530, 34, 18)}${rust(610, 540, 40, 16)}${rust(366, 400, 14, 34, 0.85)}${rust(560, 350, 22, 12, 0.8)}${drip(612, 440, 62)}${dent(590, 410, 1.3, 20)}${rust(618, 484, 16, 24, 0.85)}
          <path d="${CRACKS}" fill="none" stroke="${INK.steel}" stroke-width="3.5" stroke-linejoin="round" opacity=".8"/>
          <path d="M${BURST.join('L')}Z" fill="#33375a" stroke="${INK.steel}" stroke-width="3.5" stroke-linejoin="round" opacity=".85"/>`)}
        ${plate(outline('394,292! 460,316 540,314 610,288! 618,322! 548,350 456,352 384,326!'), rust(420, 330, 26, 10) + rust(590, 318, 20, 10))}
        ${plate(outline('404,262! 566,262! 594,300! 540,322 460,324 396,302!'), `${patch('M390 240 H600 V286 Q500 322 390 292Z', SHADE.steel, 0.55)}`)}`,
    },
    {
      name: 'openGlow', parent: 'body', hidden: true, box: [330, 290, 300, 280], pivot: [482, 456],
      svg: `<clipPath id="onChest"><path d="${CUIRASS}"/></clipPath><g clip-path="url(#onChest)"><circle cx="482" cy="456" r="140" fill="url(#halo)"/></g>
        <g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${CRACKS}" stroke="#ffb63a" stroke-width="14" opacity=".5" filter="url(#haze)"/><path d="${CRACKS}" stroke="${INK.glow}" stroke-width="8"/><path d="${CRACKS}" stroke="#ffd766" stroke-width="4"/></g>
        ${shaded(`M${BURST.join('L')}Z`, 'url(#core)', INK.glow, '', 5)}
        <circle cx="482" cy="456" r="20" fill="#fff" opacity=".9" filter="url(#blend)"/>`,
    },
    {
      name: 'tabard', parent: 'body', box: [400, 540, 190, 310], pivot: [488, 564],
      svg: shaded(outline('432,556! 546,556! 552,640 562,720 574,790! 552,776 546,812! 526,790 512,832! 494,800 478,820! 464,780 444,794! 428,720 426,640'), 'url(#cloth)', INK.cloth, `
          ${patch('M420 540 H580 V584 Q490 612 420 586Z', SHADE.cloth, 0.45)}${patch('M420 560 L456 560 C450 660 462 740 480 830 L420 830Z', SHADE.cloth, 0.4)}${patch('M508 580 C504 680 516 760 526 830 L506 830 C498 740 494 660 500 580Z', SHADE.cloth, 0.35)}
          ${nib([530, 590], [530, 690], [550, 780], 5, '#d9f3ea', 0.6)}${nib([478, 600], [472, 700], [492, 800], 4, INK.cloth, 0.5)}
          <path d="M424 754 Q498 730 580 746" fill="none" stroke="#e6d6a0" stroke-width="10" opacity=".9"/><path d="M424 738 Q498 714 580 730" fill="none" stroke="#e6d6a0" stroke-width="3.5" opacity=".8"/>
          <path d="${sun(15, 12)}" transform="translate(494 676)" fill="#f0dca0"/><circle cx="494" cy="676" r="14" fill="#f0dca0"/>`, 5.5),
    },
    {
      name: 'belt', parent: 'body', box: [370, 510, 290, 110], pivot: [500, 560],
      svg: `${shaded(outline('384,532! 440,548 540,548 634,534! 638,566! 540,582 440,582 380,564!'), 'url(#leather)', INK.wood, `${nib([390, 542], [500, 562], [630, 542], 2.5, '#e6b487', 0.8)}`, 5)}
        <circle cx="488" cy="566" r="31" fill="url(#gold)" stroke="${INK.rust}" stroke-width="5.5"/><circle cx="488" cy="566" r="19" fill="#c98a45" stroke="${INK.rust}" stroke-width="3.5"/><path d="${sun(7, 8)}" transform="translate(488 566)" fill="#ffeeb0"/><circle cx="488" cy="566" r="7" fill="#ffeeb0"/>${nib([494, 540], [512, 546], [514, 564], 3, '#fffbe2', 0.9)}
        ${rivet(420, 562, 5)}${rivet(570, 564, 5)}${rivet(602, 558, 5)}`,
    },
    {
      name: 'armShield', parent: 'body', box: [280, 310, 262, 420], pivot: [366, 372],
      svg: `${at(366, 372, 10, upperArm('far'))}${at(342, 510, -40, mail(foreArm) + vambrace('far'))}`,
    },
    {
      name: 'pauldronL', parent: 'armShield', box: [266, 260, 200, 210], pivot: [366, 372],
      svg: `
        ${plate(outline('290,392! 340,412 390,412 430,394! 428,430! 388,448 336,448 286,426!'), rust(300, 432, 22, 10), 'far')}
        ${plate(outline('284,384! 280,346 300,308 344,288 394,294 428,320 440,366 438,390! 390,412 336,410'), `${rust(290, 372, 20, 22)}${rust(416, 400, 24, 10)}${dent(350, 340, 1.1)}`, 'far')}
        ${rim('M284 384 Q336 412 388 411 Q418 404 438 390', 8)}
        ${vine('M330 292 C316 306 330 326 310 340 C296 350 300 366 288 376', [[318, 304, 200, 0.85], [322, 326, 20, 0.85], [306, 344, 190, 0.8], [290, 372, 120, 0.8]], 4)}${flower(338, 290, 15, '#ffe27a', '#eaa94a')}`,
    },
    { name: 'shield', parent: 'armShield', box: [270, 384, 330, 450], pivot: [422, 606], svg: at(422, 604, 0, SHIELD) },
    {
      name: 'head', parent: 'body', box: [370, 70, 230, 260], pivot: [488, 290],
      svg: small(`
        ${plate(HELM, `
          ${patch('M440 80 C404 110 396 150 402 176 L370 260 V80Z', SHADE.steel, 0.3)}
          ${patch('M380 240 L460 226 C500 240 560 250 600 230 V330 H380Z', SHADE.steel, 0.22)}
          ${nib([560, 120], [592, 190], [582, 268], 9, SHADE.steel, 0.3)}
          ${nib([520, 108], [556, 140], [560, 190], 7, '#ffffff', 0.95)}
          ${rust(566, 280, 40, 16)}${rust(396, 270, 18, 20)}${rust(548, 210, 14, 10, 0.8)}${dent(530, 150, 1.1, 30)}${rust(388, 150, 14, 26)}${rust(500, 240, 16, 8, 0.7)}`)}
        <path d="${VISOR} L424 314 ${VISOR_FAR.replace('M424 311', '')}Z" fill="url(#dark)"/>
        ${rim(VISOR, 7)}${rim(VISOR_FAR, 7)}
        ${plate(COMB, rust(436, 150, 10, 16) + rust(520, 92, 20, 7))}
        ${plate(NOSE, rust(430, 236, 8, 12))}
        ${[462, 482, 502].map((x, i) => `<ellipse cx="${x}" cy="${264 - i * 3}" rx="4.5" ry="7" fill="#2a2e4a"/><ellipse cx="${x - 1}" cy="${284 - i * 3}" rx="4" ry="6" fill="#2a2e4a"/>`).join('')}
        ${rivet(540, 236, 7)}${rivet(398, 156, 5)}`),
    },
    { name: 'eyes', parent: 'head', box: [370, 160, 170, 90], pivot: [445, 210], svg: small(eyes('M401 195 Q409 192 417 195 Q417 212 409 213 Q401 210 401 195Z', 'M458 194 Q482 188 506 200 Q502 217 481 217 Q461 214 458 194Z')) },
    { name: 'eyesHurt', parent: 'head', hidden: true, box: [370, 160, 170, 90], pivot: [445, 210], svg: small(squint('M404 194 L417 204 L404 213', 'M504 191 L464 204 L502 217')) },
    {
      name: 'plume', parent: 'head', box: [420, -40, 260, 190], pivot: [482, 104],
      svg: small(`
        ${vine('M476 90 C478 50 510 20 560 18 C600 18 628 40 640 74', [[480, 62, 200, 0.95], [484, 48, -50, 1], [498, 32, 160, 0.95], [512, 26, -40, 1.05], [532, 22, 100, 0.95], [552, 18, -30, 1.05], [572, 20, 95, 1], [596, 26, -10, 1], [612, 38, 110, 0.95], [630, 56, 20, 0.95], [640, 72, 75, 1]], 5)}
        ${grass(474, 92, [[-34, -34, 7], [26, -40, 7], [-10, -52, 8]])}
        ${daisy(522, 74, 25, -10)}${daisy(474, 68, 20, 10)}`),
    },
    {
      name: 'armSword', parent: 'body', box: [590, 310, 180, 270], pivot: [648, 372],
      svg: at(648, 372, -24, upperArm('steel')),
    },
    { name: 'foreSword', parent: 'armSword', box: [672, 479, 86, 220], pivot: [715, 523], svg: at(715, 523, 0, mail(foreArm)) },
    { name: 'sword', parent: 'foreSword', box: [590, 570, 520, 420], pivot: [715, 710], svg: at(715, 710, -53, SWORD) },
    { name: 'vambrace', parent: 'foreSword', box: [654, 467, 124, 296], pivot: [715, 523], svg: at(715, 523, 0, vambrace('steel')) },
    {
      name: 'pauldronR', parent: 'body', box: [540, 240, 250, 250], pivot: [648, 372],
      svg: `
        ${plate(PAULDRON_R.low, rust(610, 456, 30, 12) + rust(752, 436, 16, 14))}
        ${plate(PAULDRON_R.mid, rust(728, 424, 40, 12) + rust(594, 420, 14, 12) + rust(660, 432, 18, 8, 0.8))}
        ${plate(PAULDRON_R.top, `${patch('M540 270 L606 280 C580 330 590 380 620 416 L540 416Z', SHADE.steel, 0.32)}${under(MOSS_R)}${rust(660, 402, 40, 10)}${rust(572, 372, 14, 18)}${dent(690, 368, 1.2, -10)}${rust(738, 372, 34, 16)}${drip(716, 384, 22)}${nib([752, 340], [762, 356], [762, 378], 5, '#ffffff', 0.9)}`)}
        ${rim('M566 386 L636 409 Q712 408 770 382', 9)}${[600, 676, 744].map((x, i) => rivet(x, [386, 396, 378][i], 6)).join('')}
        ${moss(MOSS_R, [[620, 288], [650, 282], [684, 284], [712, 300], [736, 318], [668, 298]])}
        ${flower(640, 278, 17, '#ffffff', '#c9d2ea')}${flower(714, 298, 15, '#ffb9c9', '#e87f9f')}${flower(682, 270, 13, '#ffe27a', '#eaa94a')}`,
    },
  ],
}
