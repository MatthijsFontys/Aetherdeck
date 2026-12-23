import { gradient, nib, patch, radial, shaded, softFilter, svg } from './rig'
import type { Layer } from './scenery'

// The run map, in 1280x720 stage units: a parchment on a table. Light comes from the upper right.
// The middle stays bare, because the game draws a different set of stops and paths there every run.

type Point = [x: number, y: number]
type Band = [x: number, y: number, width: number]

const INK = { paper: '#7a5636', line: '#b08f62', rock: '#5f6f8c', hill: '#5d8a52', gold: '#7a4e24', gem: '#2c6796', water: '#3d83a3', stone: '#6d6253' }

const f = (v: number) => String(+v.toFixed(1))
const line = (points: Point[]) => `M${points.map((p) => p.map(f).join(' ')).join('L')}`

/** Rounds off the corners between the points, so few samples still give a smooth line. */
const round = (points: Point[]) =>
  points.slice(1, -1).reduce((d, [x, y], i) => `${d}Q${f(x)} ${f(y)} ${f((x + points[i + 2][0]) / 2)} ${f((y + points[i + 2][1]) / 2)}`, line(points.slice(0, 1))) + line(points.slice(-1)).replace('M', 'L')

/** The same seed always gives the same numbers, so the picture never changes. */
function random(seed: number) {
  let s = seed * 7919 + 13
  return (from = 0, to = 1) => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return from + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (to - from)
  }
}

/** Smooth open curve through points of any size, with a sample about every `step` units. */
function curve<T extends number[]>(points: T[], step = 9): T[] {
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))]
  const out = points.slice(1).flatMap((_, i) => {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    const n = Math.max(2, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step))
    return Array.from({ length: n }, (_, j) => {
      const t = j / n
      return p1.map((_, k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3)) as T
    })
  })
  return [...out, at(points.length - 1)]
}

/** Shape around a line. `flat` squeezes it vertically, for things that lie on the ground. */
function ribbonOf(points: Band[], flat = 1): string {
  const sides = [1, -1].map((side) =>
    points.map(([x, y, w], i): Point => {
      const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]]
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
      return [x - ((b[1] - a[1]) / len) * w * 0.5 * side, y + ((b[0] - a[0]) / len) * w * 0.5 * side * flat]
    }),
  )
  return `${round(sides[0])}${round(sides[1].reverse()).replace('M', 'L')}Z`
}

/** Long pen line, thick in the middle and thin at both ends. */
function pen(points: Point[], width: number, color: string, opacity = 1, step = 9): string {
  const c = curve(points, step)
  return `<path d="${ribbonOf(c.map(([x, y], i): Band => [x, y, width * Math.abs(Math.sin((Math.PI * i) / (c.length - 1))) ** 0.6]))}" fill="${color}" opacity="${opacity}"/>`
}

const layer = (name: string, x: number, y: number, w: number, h: number, body: string, defs = ''): Layer => ({ name, x, y, w, h, svg: svg(`${x} ${y} ${w} ${h}`, w * 1.5, h * 1.5, defs, body) })

// ---------------------------------------------------------------- table and parchment

const SHEET = { left: 48, top: 63, right: 1232, bottom: 706 }

/** Edge of the parchment: slightly wavy, with a few torn notches (place along the side, width, depth). */
function tornEdge(): string {
  const rnd = random(4)
  const { left, top, right, bottom } = SHEET
  const side = (length: number, at: (along: number, inward: number) => Point, tears: [number, number, number][]) => {
    const points: Point[] = []
    for (let s = 0; s < length - 6; s += rnd(9, 22)) {
      if (tears.some(([p, w]) => Math.abs(s - p) < w * 0.5 + 5)) continue
      points.push(at(s, Math.sin(s / 47 + length) * 1.1 + rnd(-0.7, 0.7)))
    }
    for (const [p, w, d] of tears) points.push(at(p - w / 2, 0.5), at(p - w * 0.28, d * 0.45), at(p - w * 0.12, d * 0.6), at(p, d), at(p + w * 0.2, d * 0.5), at(p + w * 0.34, d * 0.42), at(p + w / 2, 0))
    return points.sort((a, b) => (at(1, 0)[0] - at(0, 0)[0]) * (a[0] - b[0]) + (at(1, 0)[1] - at(0, 0)[1]) * (a[1] - b[1]))
  }
  const [w, h] = [right - left, bottom - top]
  return `${line([
    ...side(w, (s, d) => [left + s, top + d], [[148, 30, 11], [402, 14, 4], [1016, 32, 12], [872, 12, 4]]),
    ...side(h, (s, d) => [right - d, top + s], [[150, 26, 11], [342, 12, 4], [520, 30, 12]]),
    ...side(w, (s, d) => [right - s, bottom - d], [[170, 34, 12], [520, 14, 4], [944, 28, 10]]),
    ...side(h, (s, d) => [left + d, bottom - s], [[132, 28, 11], [300, 12, 4], [488, 26, 12]]),
  ])}Z`
}

function table(): string {
  const rnd = random(12)
  const seams = [-10, 146, 276, 384, 494, 620, 740]
  const tones = ['#94694a', '#8c6245', '#966c4d', '#8b6144', '#93694a', '#8a6144']
  return seams.slice(0, -1).map((y, i) => {
    const h = seams[i + 1] - y
    const grain = [[-10, 60], [1222, 1290]].map(([a, b]) => Array.from({ length: Math.round(h / 17) }, (_, n) => {
      const [gy, dip] = [y + 12 + n * 17 + rnd(-4, 4), rnd(-5, 5)]
      return nib([a, gy], [(a + b) / 2 + rnd(-12, 12), gy + dip], [b, gy + rnd(-3, 3)], rnd(0.5, 1.1), n % 3 ? '#6f4930' : '#b58862', 0.5)
    }).join('')).join('')
    return `<rect x="0" y="${y}" width="1280" height="${h}" fill="${tones[i]}"/><rect x="0" y="${y + 1.5}" width="1280" height="2.5" fill="#b98d67" opacity=".65"/>${grain}<path d="M0 ${y - 2}H1280V${y + 1}H0Z" fill="#5a3a28"/>`
  }).join('') + `
    ${pen([[180, 54], [330, 57], [480, 51], [620, 50]], 1.6, '#6f4930', 0.55)}${pen([[700, 49], [860, 55], [1010, 50], [1190, 56]], 1.6, '#6f4930', 0.55)}${pen([[240, 48], [380, 50], [520, 47]], 1.3, '#b58862', 0.5)}
    ${pen([[60, 714], [340, 711], [640, 715], [900, 712]], 1.4, '#6f4930', 0.5)}
    ${[[22, 160], [22, 262], [22, 398], [22, 480], [1259, 160], [1259, 262], [1259, 398], [1259, 480], [22, 634], [1259, 634]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="#5a3a28"/><circle cx="${x + 0.7}" cy="${y - 0.7}" r="1" fill="#c79a72"/>`).join('')}
    <rect width="1280" height="720" fill="url(#lamp)"/>`
}

const FRAME = { left: 70, top: 86, right: 1210, bottom: 684, scoop: 44 }

/** Border line with hollow corners around the crystals, moved inward by `o`. */
function frame(o: number): string {
  const { left: l, top: t, right: r, bottom: b, scoop } = FRAME
  const q = scoop + o
  const k = +Math.sqrt(q * q - o * o).toFixed(1)
  const arc = `A${q} ${q} 0 0 0`
  return `M${l + k} ${t + o}H${r - k}${arc} ${r - o} ${t + k}V${b - k}${arc} ${r - k} ${b - o}H${l + k}${arc} ${l + o} ${b - k}V${t + k}${arc} ${l + k} ${t + o}Z`
}

/** Curl with a long tail that hangs from the border line. */
function scroll(): string {
  const spiral = Array.from({ length: 14 }, (_, i): Point => {
    const [a, r] = [-Math.PI / 2 - i * 0.62, 10 - i * 0.62]
    return [20 + Math.cos(a) * r, 16 + Math.sin(a) * r]
  })
  return `${pen([[84, 3], [66, 9], [48, 10], [34, 5.5], ...spiral], 1.9, INK.line, 1, 5)}${pen([[50, 10], [58, 14], [68, 13]], 2, INK.line, 1, 4)}${pen([[30, 5], [16, 0], [2, 3]], 1.8, INK.line, 1, 4)}`
}

const corners = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sy]) => ({ x: sx > 0 ? FRAME.left : FRAME.right, y: sy > 0 ? FRAME.top : FRAME.bottom, sx, sy }))

/** Crystal in a gold setting. */
const crystal = (x: number, y: number) => `<g transform="translate(${x} ${y}) scale(.94)">
  <ellipse cx="-3" cy="17" rx="24" ry="12" fill="#6b4526" opacity=".3"/><circle cy="-6" r="33" fill="url(#glow)"/>
  ${shaded('M-20 9C-20 1 -11 -4 0 -4S20 1 20 9V14C20 21 11 26 0 26S-20 21 -20 14Z', 'url(#gold)', INK.gold, `
    <path d="M-21 9C-20 17 -10 20 0 20S20 17 21 9V30H-21Z" fill="#a56a2c" opacity=".75"/>
    <path d="M-21 14C-20 21 -10 24 0 24S20 21 21 14" fill="none" stroke="#7a4e24" stroke-width="1" opacity=".6"/>
    <ellipse cy="8.5" rx="14" ry="7.5" fill="#8a5423"/>${nib([4, 18.6], [15, 17], [19, 10], 1.3, '#fff0bd')}`, 1.6)}
  ${shaded('M1 -30L11 -17L13 1L6 13L-6 13L-13 2L-10 -16Z', '#5fb9ee', INK.gem, `
    <path d="M1 -30L-10 -16L-13 2L-5 -1L-3 -14Z" fill="#6fc4f2"/><path d="M-13 2L-6 13L-3 6L-5 -1Z" fill="#3b8fce"/>
    <path d="M1 -30L-3 -14L5 -15L11 -17Z" fill="#dff7ff"/><path d="M-3 -14L-5 -1L-3 6L5 5L7 -2L5 -15Z" fill="#92dcfa"/>
    <path d="M5 -15L11 -17L13 1L7 -2Z" fill="#bcebfd"/><path d="M7 -2L13 1L6 13L5 5Z" fill="#4da3dd"/><path d="M-3 6L5 5L6 13L-6 13Z" fill="#3482c4"/>
    <path d="M-1 -12L3 -12.5L4 -5L-2 0Z" fill="#fff" opacity=".6"/><path d="M1 -30L-3 -14L-5 -1L-3 6L5 5L7 -2L5 -15Z" fill="none" stroke="#f0fcff" stroke-width=".8" opacity=".8"/>`, 1.6)}
  <path d="M-14 17C-18 9 -14 2 -7 0C-9 6 -8 12 -5 18Q-10 21 -14 17ZM14 17C18 9 14 2 7 0C9 6 8 12 5 18Q10 21 14 17ZM-4 20C-4 14 -2 11 0 8C2 11 4 14 4 20Q0 22 -4 20Z" fill="#f3c768" stroke="${INK.gold}" stroke-width="1.2" stroke-linejoin="round"/>${nib([13.5, 15], [15, 8], [9.5, 2.5], 0.9, '#fff3c6')}${nib([-9, 16], [-13, 9], [-9.5, 3], 0.7, '#fff3c6')}${nib([1.5, 19], [2, 14], [0.5, 10], 0.6, '#fff3c6')}</g>`

/** Old water stain: hardly any colour, with a slightly darker rim. */
const stain = (points: Point[], opacity: number) => {
  const d = `${round(curve([...points, points[0]], 20))}Z`
  return `<path d="${d}" fill="#d8ae6c" opacity="${opacity}"/><path d="${d}" fill="none" stroke="#c0935a" stroke-width="1.6" opacity="${opacity}"/>`
}

function paper(): string {
  const { left, top, right, bottom } = SHEET
  const [w, h] = [right - left, bottom - top]
  const edge = tornEdge()
  return `${table()}
    <path d="${edge}" fill="#3f2718" opacity=".55" transform="translate(-4 7)" filter="url(#soft)"/><path d="${edge}" fill="#6a4529" transform="translate(-1.2 2.6)"/>
    ${shaded(edge, 'url(#sheet)', INK.paper, `
      ${stain([[120, 60], [260, 66], [330, 110], [300, 150], [220, 158], [150, 190], [90, 176], [40, 200], [30, 60]], 0.1)}
      ${stain([[900, 720], [930, 684], [1010, 690], [1080, 664], [1160, 676], [1190, 620], [1240, 590], [1250, 720]], 0.1)}
      ${stain([[1010, 50], [1040, 110], [1110, 130], [1140, 180], [1250, 190], [1250, 50]], 0.09)}
      ${stain([[40, 560], [90, 580], [110, 640], [190, 660], [230, 720], [40, 720]], 0.1)}
      <rect x="${left - 4}" y="${top - 4}" width="${w + 8}" height="44" fill="url(#eT)"/><rect x="${left - 4}" y="${bottom - 50}" width="${w + 8}" height="54" fill="url(#eB)"/>
      <rect x="${left - 4}" y="${top - 4}" width="54" height="${h + 8}" fill="url(#eL)"/><rect x="${right - 40}" y="${top - 4}" width="44" height="${h + 8}" fill="url(#eR)"/>
      <path d="${edge}" fill="none" stroke="#fff6df" stroke-width="3.6" opacity=".75"/>`, 1.5)}
    <path d="${frame(0)}" fill="none" stroke="${INK.line}" stroke-width="2.4"/><path d="${frame(8)}" fill="none" stroke="${INK.line}" stroke-width="1.2"/>
    ${corners.map(({ x, y, sx, sy }) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><g transform="translate(58 8)">${scroll()}</g><g transform="translate(8 58) matrix(0 1 1 0 0 0)">${scroll()}</g></g>${crystal(x + 8 * sx, y + (sy > 0 ? 15 : -12))}`).join('')}`
}

const side = (id: string, x2: number, y2: number, flip: boolean) =>
  `<linearGradient id="${id}" x1="${flip ? x2 : 0}" y1="${flip ? y2 : 0}" x2="${flip ? 0 : x2}" y2="${flip ? 0 : y2}"><stop offset="0" stop-color="#d9ae6e" stop-opacity=".6"/><stop offset=".4" stop-color="#e4c08a" stop-opacity=".22"/><stop offset="1" stop-color="#ecd0a0" stop-opacity="0"/></linearGradient>`

const paperDefs = [
  softFilter(5),
  radial('lamp', [[0, '#ffdca8', 0.28], [1, '#ffdca8', 0]], 'cx="0.85" cy="0.1" r="0.9"'),
  radial('sheet', [[0, '#fbf2de'], [0.6, '#f8ebd1'], [1, '#f2dfbb']], 'cx="0.52" cy="0.45" r="0.68"'),
  side('eT', 0, 1, false), side('eB', 0, 1, true), side('eL', 1, 0, false), side('eR', 1, 0, true),
  radial('glow', [[0, '#8fdcff', 0.6], [0.5, '#a8e4ff', 0.28], [1, '#a8e4ff', 0]]),
  gradient('gold', [[0, '#c98a3c'], [0.45, '#f0c066'], [0.8, '#ffe39a'], [1, '#dba04a']], 'h'),
].join('')

// ---------------------------------------------------------------- landscape

/** The paint ends in a soft edge (clockwise points), and two paler washes run out further, like watercolour. */
function wash(id: string, points: Point[], seed: number): string {
  const rnd = random(seed)
  const c = curve([...points, points[0]], 24)
  const spill = (from: number, to: number, opacity: number) => {
    const edge = c.slice(0, -1).map(([x, y], i): Point => {
      const [a, b] = [c[Math.max(0, i - 1)], c[i + 1]]
      const reach = rnd(from, to) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1)
      return [Math.min(rnd(1192, 1199), Math.max(rnd(81, 88), x + (b[1] - a[1]) * reach)), Math.min(rnd(667, 673), y - (b[0] - a[0]) * reach)]
    })
    return `<path d="${round(curve([...edge, edge[0]], 12))}Z" fill="#fff" opacity="${opacity}"/>`
  }
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="70" y="100" width="1140" height="590">${spill(12, 32, 0.16)}${spill(3, 15, 0.3)}<path d="${round(c)}Z" fill="#fff" filter="url(#soft)"/></mask>`
}

// The bays on the side of the middle keep the land from looking like a cut-out strip.
const EDGE_L: Point[] = [[92, 130], [340, 130], [346, 220], [340, 270], [314, 304], [318, 334], [342, 366], [344, 402], [322, 436], [280, 462], [256, 488], [266, 520], [306, 550], [338, 584], [341, 622], [318, 650], [270, 656], [220, 650], [164, 640], [136, 616], [122, 574], [106, 534], [95, 490], [104, 430], [92, 370], [100, 310], [92, 240]]
const EDGE_R: Point[] = [[944, 130], [1186, 130], [1184, 250], [1178, 310], [1188, 370], [1180, 430], [1186, 490], [1172, 536], [1158, 580], [1140, 618], [1112, 642], [1060, 652], [1010, 660], [976, 654], [944, 632], [960, 600], [998, 574], [1000, 540], [954, 508], [928, 474], [930, 434], [968, 402], [998, 372], [988, 336], [952, 304], [942, 260], [946, 200]]

interface Peak {
  /** Left foot, peak, right foot and the bends in between. */
  edge: Point[]
  /** Line between the shaded left side and the lit right side, from the peak down. */
  ridge: Point[]
  /** Lower edge of the snow, from left to right. */
  snow: Point[]
  colors: [light: string, dark: string]
  shade?: number
  extra?: string
}

const mountain = ({ edge, ridge, snow, colors: [light, dark], shade = 0.34, extra = '' }: Peak) => {
  const [x0, x1] = [edge[0][0], edge[edge.length - 1][0]]
  return shaded(`${line(edge)}Z`, light, INK.rock, `
    ${extra}
    ${snow.length ? `<path d="${line(snow)}V100H${snow[0][0]}Z" fill="#fbfdff"/><path d="${line(snow)}" fill="none" stroke="${dark}" stroke-width="1.4" opacity=".6"/>` : ''}
    <path d="${line([...ridge, [x0, 340], [x0, 100]])}Z" fill="${dark}" opacity="${shade}"/>
    <rect x="${x0}" y="250" width="${x1 - x0}" height="80" fill="url(#mist)"/>`, 1.3)
}

const LEFT_PEAKS = [
  mountain({ edge: [[60, 330], [84, 262], [98, 246], [108, 240], [120, 248], [150, 330]], ridge: [[108, 240], [104, 262], [110, 330]], snow: [], colors: ['#c8dcdf', '#8fb0c4'] }),
  mountain({
    edge: [[250, 330], [276, 276], [292, 252], [304, 242], [318, 226], [330, 236], [340, 250], [356, 262], [380, 296], [400, 330]],
    ridge: [[318, 226], [314, 246], [322, 262], [316, 282], [326, 330]],
    snow: [[290, 262], [300, 254], [306, 262], [314, 254], [320, 266], [328, 254], [336, 260], [350, 252]], colors: ['#d3c9e2', '#7f7db4'],
  }),
  mountain({
    edge: [[112, 330], [140, 296], [160, 270], [172, 258], [186, 236], [200, 218], [208, 202], [222, 188], [232, 175], [242, 184], [252, 200], [264, 210], [276, 232], [292, 250], [300, 268], [322, 290], [346, 330]],
    ridge: [[232, 175], [227, 194], [232, 208], [222, 228], [230, 246], [218, 268], [228, 288], [222, 330]],
    snow: [[180, 236], [198, 228], [204, 238], [214, 224], [222, 240], [229, 230], [236, 250], [246, 228], [252, 238], [262, 226], [272, 236], [288, 230]], colors: ['#a4cfd6', '#4a6b9c'], shade: 0.42,
    extra: `${patch('M264 226L270 250L265 268L282 296L300 330H266L256 298L260 272L254 250Z', '#5f8fae', 0.42)}${patch('M288 244L296 268L318 296L330 330H312L298 298L288 272Z', '#5f8fae', 0.36)}`,
  }),
  mountain({
    edge: [[50, 330], [84, 284], [104, 264], [116, 246], [130, 232], [140, 221], [152, 231], [164, 246], [180, 256], [196, 280], [214, 296], [240, 330]],
    ridge: [[140, 221], [136, 240], [142, 254], [132, 272], [140, 292], [134, 330]],
    snow: [[104, 262], [118, 254], [124, 262], [131, 250], [139, 266], [147, 252], [154, 260], [162, 250], [176, 256]], colors: ['#b8d8a8', '#4f8d86'], shade: 0.4,
    extra: `${patch('M158 254L166 274L162 288L178 310L184 330H162L154 306L156 286L150 268Z', '#6fa884', 0.5)}`,
  }),
].join('')

const RIGHT_PEAKS = [
  mountain({ edge: [[1130, 330], [1156, 262], [1170, 244], [1180, 238], [1194, 250], [1230, 330]], ridge: [[1180, 238], [1176, 258], [1184, 330]], snow: [], colors: ['#c8dcdf', '#8fb0c4'] }),
  mountain({
    edge: [[880, 330], [900, 284], [920, 262], [932, 240], [944, 228], [956, 236], [970, 254], [984, 262], [1010, 330]],
    ridge: [[944, 228], [940, 246], [948, 262], [940, 284], [950, 330]],
    snow: [[916, 262], [928, 254], [934, 264], [941, 254], [948, 268], [956, 256], [962, 262], [976, 254]], colors: ['#c3d8e8', '#6f8fbd'],
  }),
  mountain({
    edge: [[900, 330], [926, 298], [944, 270], [958, 262], [972, 240], [986, 222], [994, 204], [1008, 190], [1018, 173], [1030, 186], [1038, 200], [1054, 212], [1066, 232], [1078, 246], [1090, 270], [1112, 292], [1136, 330]],
    ridge: [[1018, 173], [1015, 196], [1022, 212], [1010, 236], [1018, 256], [1004, 276], [1014, 298], [1008, 330]],
    snow: [[968, 240], [984, 228], [992, 238], [1000, 226], [1009, 246], [1017, 230], [1026, 240], [1032, 252], [1040, 230], [1050, 240], [1058, 226], [1076, 236]], colors: ['#cbbfdf', '#5f5f9e'], shade: 0.42,
    extra: `${patch('M1050 238L1056 262L1050 280L1066 304L1076 330H1046L1040 304L1044 280L1038 260Z', '#8f84ba', 0.5)}${patch('M1074 240L1082 268L1102 296L1116 330H1096L1084 298L1074 268Z', '#8f84ba', 0.42)}`,
  }),
  mountain({
    edge: [[1040, 330], [1066, 294], [1080, 282], [1094, 258], [1108, 240], [1120, 224], [1130, 216], [1142, 228], [1156, 238], [1170, 260], [1186, 274], [1230, 330]],
    ridge: [[1130, 216], [1126, 234], [1133, 250], [1122, 270], [1132, 290], [1124, 330]],
    snow: [[1096, 258], [1108, 248], [1115, 257], [1122, 246], [1130, 263], [1138, 248], [1146, 256], [1154, 244], [1170, 250]], colors: ['#a9d6cd', '#467f94'], shade: 0.4,
    extra: `${patch('M1150 252L1158 272L1153 288L1170 312L1176 330H1152L1144 306L1147 284L1141 266Z', '#62a3a6', 0.45)}`,
  }),
].join('')

/** One hill: its crest from left to right and its colours (crest, body). */
type Hill = [crest: Point[], light: string, body: string]

const hills = (list: Hill[]) =>
  list.map(([crest, light, body], i) => {
    const c = curve(crest, 26)
    const [first, last] = [c[0], c[c.length - 1]]
    const down = (d: number, from = 0, to = 1) => c.slice(Math.floor(from * c.length), Math.ceil(to * c.length)).map(([x, y]): Point => [x, y + d])
    const top = Math.min(...crest.map((p) => p[1]))
    return `${i ? pen(down(-7), 20, '#6fa35c', 0.17, 26) : ''}
      <linearGradient id="h${top}" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${top + 130}"><stop offset="0" stop-color="${light}"/><stop offset="1" stop-color="${body}"/></linearGradient>
      <path d="${round(c)}L${f(last[0])} 700H${f(first[0])}Z" fill="url(#h${top})"/>${pen(down(40, 0, 0.6), 44, 'url(#shade)', 0.24, 26)}${pen(down(22, 0.25), 28, 'url(#sun)', 0.42, 26)}
      ${pen(down(4), 6, '#e9f5bd', 0.7, 26)}${pen(crest, 1.8, INK.hill, 0.85, 20)}`
  }).join('')

const LEFT_HILLS = hills([
  [[[70, 304], [120, 297], [180, 303], [240, 315], [300, 305], [390, 294]], '#d2e6ad', '#b4d68d'],
  [[[110, 372], [170, 350], [250, 336], [320, 332], [390, 336]], '#cbe39d', '#acd17d'],
  [[[70, 346], [130, 340], [190, 350], [250, 366], [310, 394], [390, 424]], '#c4e08f', '#a2cc74'],
  [[[110, 512], [180, 470], [240, 436], [300, 408], [390, 390]], '#bfdd8a', '#9cc870'],
  [[[70, 464], [130, 472], [180, 502], [230, 536], [300, 566], [390, 590]], '#b9da82', '#96c46c'],
  [[[70, 580], [130, 584], [186, 606], [226, 640], [250, 690]], '#aed479', '#8abc64'],
])

const RIGHT_HILLS = hills([
  [[[890, 306], [950, 293], [1010, 299], [1070, 313], [1130, 306], [1210, 292]], '#d2e6ad', '#b4d68d'],
  [[[890, 346], [950, 340], [1010, 352], [1070, 374], [1130, 400]], '#cbe39d', '#acd17d'],
  [[[890, 496], [946, 460], [1000, 428], [1080, 404], [1140, 390], [1210, 386]], '#c4e08f', '#a2cc74'],
  [[[890, 450], [940, 468], [1040, 506], [1110, 542], [1140, 574], [1170, 616]], '#bcdc87', '#99c66e'],
  [[[930, 690], [1000, 648], [1060, 618], [1130, 588], [1210, 572]], '#b6d87f', '#91c169'],
  [[[890, 622], [940, 632], [974, 654], [996, 694]], '#aed479', '#8abc64'],
])

/** A few faint blades of grass, so the green areas are not empty but stay calm. */
const grass = (spots: Point[]) =>
  spots.map(([x, y], i) => {
    const s = 0.55 + (y - 300) / 700
    const blade = (dx: number, lean: number, h: number) => nib([x + dx * s, y], [x + (dx + lean * 0.3) * s, y - h * 0.6 * s], [x + (dx + lean) * s, y - h * s], 1 * s, i % 3 ? '#6ea25a' : '#5f9651', 0.6)
    return blade(-4, -4, 7) + blade(0, 0.5, 10) + blade(4, 5, 8)
  }).join('')

const landDefs = gradient('sun', [[0, '#dcee9e00'], [0.65, '#dcee9e'], [1, '#dcee9e']], 'h') + gradient('shade', [[0, '#76b060'], [0.3, '#76b060'], [1, '#76b06000']], 'h') + softFilter(6) + wash('fadeL', EDGE_L, 3) + wash('fadeR', EDGE_R, 8) + '<linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f3dc" stop-opacity="0"/><stop offset="1" stop-color="#e3f0cf" stop-opacity=".85"/></linearGradient>'

const land = `
  <g mask="url(#fadeL)">${LEFT_PEAKS}${LEFT_HILLS}${grass([[150, 322], [270, 324], [226, 356], [130, 378], [290, 408], [196, 418], [124, 436], [120, 536], [214, 566], [310, 640], [212, 648], [146, 618]])}</g>
  <g mask="url(#fadeR)">${RIGHT_PEAKS}${RIGHT_HILLS}${grass([[1010, 326], [1150, 326], [1050, 392], [1110, 440], [1160, 424], [1040, 462], [980, 520], [1050, 566], [1160, 516], [1150, 616], [1080, 646], [964, 654]])}</g>`

// ---------------------------------------------------------------- rivers

interface River {
  /** The middle of the water, from far to near. */
  course: Band[]
  /** Light on the water: part of the course (0 to 1), distance from the middle, thickness. */
  glints: [from: number, to: number, side: number, width: number][]
  /** Round pool at the start: x, y, rx, ry. */
  pool?: [number, number, number, number]
}

/** Water with a sandy bank on the far side, where you look down on it. */
function river({ course, glints, pool }: River): string {
  const rnd = random(course.length)
  const c = curve(course, 13)
  const wobble = c.map(() => rnd(-1, 3))
  /** The water shape made wider, or moved. Everything shrinks with the river, so it starts as a thread. */
  const grow = (k: number, add: number, dx = 0, dy = 0, rough = 0) => {
    const p = pool ? `M${pool[0] - pool[2] * k - add / 2 + dx} ${pool[1] + dy}a${pool[2] * k + add / 2} ${pool[3] * k + add / 2} 0 1 0 0 -.1Z` : ''
    return p + ribbonOf(c.map(([x, y, w], i): Band => {
      const thin = Math.min(1, w / 18)
      return [x + dx * thin, y + dy * thin, w * k + (add + wobble[i] * rough) * thin]
    }), 0.62)
  }
  const water = grow(1, 0)
  const id = `w${course.length}`
  return `<path d="${grow(1.15, 9, 0, 2, 1)}" fill="#7fb05c" opacity=".35"/>
    <path d="${grow(1.12, 5, 2, -2.5, 1)}" fill="#e8d3a4" stroke="#94905a" stroke-width="2" stroke-linejoin="round"/><path d="${grow(1.12, 5, 2, -2.5, 1)}" fill="#e8d3a4"/>
    <path d="${water}" fill="none" stroke="${INK.water}" stroke-width="2.6" stroke-linejoin="round"/>
    <clipPath id="${id}"><path d="${water}"/></clipPath><path d="${water}" fill="#58a8cf"/>
    <g clip-path="url(#${id})"><path d="${grow(1, 0, -1.2, 3.8)}" fill="url(#water)"/><path d="${grow(0.55, 0, -4, 6)}" fill="#a5dff0" opacity=".4"/>
    ${glints.map(([a, b, side, w]) => {
      const part = c.slice(Math.round(a * c.length), Math.round(b * c.length)).map(([x, y, width]): Point => [x + side * width, y + side * width * 0.4])
      return pen(part, w, '#f6feff', 0.9, 14)
    }).join('')}</g>`
}

const waterDefs = gradient('water', [[0, '#8fd2e6'], [0.4, '#6bbddc'], [1, '#54acd4']])

const riverL = river({
  course: [[152, 300, 1], [138, 311, 3.5], [182, 328, 6.5], [258, 347, 11], [314, 378, 16], [300, 412, 20], [238, 436, 23], [178, 464, 26], [172, 504, 30], [226, 538, 33], [286, 570, 36], [302, 612, 40], [270, 654, 44], [262, 698, 48]],
  glints: [[0.22, 0.36, 0.12, 1.4], [0.42, 0.52, -0.1, 1.5], [0.54, 0.66, -0.22, 1.8], [0.66, 0.78, 0.12, 1.8], [0.78, 0.9, 0.24, 2], [0.86, 0.96, -0.18, 2]],
})

/** Grass that hangs over the edge of the cliff, and grass at its foot. */
const lip = (points: Point[]) => shaded(`${round(curve([...points, points[0]], 5))}Z`, '#cfe6a1', INK.hill, pen(points.slice(5).map(([x, y]): Point => [x, y - 1]), 7, '#8dbd6c', 0.6, 8), 1.2)
const foot = (points: Point[]) => {
  const c = curve([...points, points[0]], 6)
  return `<path d="${round(c)}Z" fill="url(#foot)"/>${pen(points.slice(0, -2), 1.3, INK.hill, 0.7, 6)}`
}

const ROCK = { light: '#cfc3ad', mid: '#b5a893', dark: '#8f8474' }

const waterfall = `
  ${river({ course: [[1168, 301, 1], [1166, 308, 3.5], [1144, 315, 7], [1108, 325, 14], [1088, 341, 21], [1088, 350, 22]], glints: [[0.3, 0.7, 0, 1.2]] })}
  ${shaded('M1008 392L1022 366L1040 346H1210V392Q1150 402 1088 398Q1040 402 1008 392Z', ROCK.mid, INK.stone, `
    ${patch('M1005 394L1022 366L1040 344L1046 366L1038 400Z', ROCK.dark, 0.7)}${patch('M1058 340H1078V402H1052L1062 374Z', ROCK.dark, 0.6)}${patch('M1112 340H1128L1124 366L1131 402H1108L1116 368Z', ROCK.light, 0.9)}
    ${patch('M1134 340H1149L1146 368L1155 402H1135L1140 368Z', ROCK.dark, 0.45)}${patch('M1162 340H1183L1178 364L1187 402H1163L1168 364Z', ROCK.light, 0.8)}
    ${nib([1046, 354], [1050, 370], [1041, 390], 0.9, INK.stone)}${nib([1110, 354], [1108, 370], [1112, 390], 0.8, INK.stone)}${nib([1132, 356], [1129, 370], [1135, 390], 0.9, INK.stone)}${nib([1160, 356], [1164, 370], [1161, 388], 0.8, INK.stone)}${nib([1117, 372], [1121, 376], [1128, 372], 0.7, INK.stone, 0.8)}${nib([1141, 368], [1146, 373], [1153, 370], 0.7, INK.stone, 0.8)}${nib([1024, 376], [1030, 380], [1038, 377], 0.7, INK.stone, 0.8)}`, 1.2)}
  ${lip([[1000, 396], [1012, 376], [1026, 354], [1046, 340], [1064, 337], [1078, 340], [1078, 346], [1072, 354], [1065, 348], [1058, 350], [1052, 359], [1044, 351], [1036, 360], [1031, 361], [1025, 374], [1018, 379], [1012, 391]])}
  ${lip([[1099, 340], [1116, 334], [1146, 337], [1174, 332], [1215, 336], [1215, 354], [1196, 352], [1189, 358], [1180, 351], [1170, 354], [1163, 362], [1154, 352], [1143, 350], [1134, 357], [1125, 350], [1116, 349], [1109, 355], [1101, 349]])}
  ${foot([[996, 402], [1006, 391], [1016, 394], [1024, 388], [1034, 392], [1046, 387], [1060, 392], [1070, 404], [1050, 412], [1010, 412]])}${foot([[1104, 404], [1114, 392], [1126, 394], [1136, 387], [1148, 391], [1162, 386], [1176, 390], [1190, 385], [1215, 388], [1215, 410], [1150, 414]])}`

const cascade = `
  ${shaded('M1077 340Q1088 344 1100 340Q1103 364 1104 398H1072Q1073 364 1077 340Z', 'url(#fall)', INK.water, `
    ${nib([1082, 344], [1080, 368], [1079, 394], 1.8, '#fff', 0.9)}${nib([1090, 346], [1089, 368], [1088, 390], 2.2, '#fff', 0.85)}${nib([1097, 345], [1098, 366], [1099, 394], 1.5, '#fff', 0.9)}${nib([1086, 352], [1085, 370], [1084, 392], 0.8, '#5aaed3', 0.7)}${nib([1094, 350], [1094, 372], [1095, 392], 0.8, '#5aaed3', 0.7)}`, 1.2)}
  <path d="M1064 400a6 5 0 0 1 5 -8a7 6 0 0 1 11 -4a8 7 0 0 1 14 0a7 6 0 0 1 11 4a6 5 0 0 1 6 8q-24 7 -47 0Z" fill="#f4fdff"/><path d="M1070 401q18 5 36 0q-6 -4 -12 -2q-6 -4 -12 0q-7 -2 -12 2Z" fill="#bfe8f4"/>
  <ellipse cx="1088" cy="402" rx="31" ry="8" fill="none" stroke="#f4fdff" stroke-width="1.3" opacity=".7" stroke-dasharray="22 9 34 14"/>`

const riverR = `${waterfall}
  ${river({
    pool: [1088, 400, 40, 13],
    course: [[1080, 402, 26], [1036, 412, 27], [980, 432, 25], [950, 460, 27], [984, 490, 29], [1054, 510, 31], [1114, 540, 34], [1120, 582, 37], [1066, 616, 40], [1014, 652, 44], [1002, 698, 49]],
    glints: [[0.12, 0.24, 0.1, 1.5], [0.26, 0.36, -0.2, 1.6], [0.4, 0.52, 0.1, 1.8], [0.56, 0.66, 0.24, 1.9], [0.7, 0.82, 0, 2], [0.86, 0.96, -0.2, 2]],
  })}
  ${cascade}`

const riverFade = (left: number, right: number) => softFilter(4) + wash('fade', [[left, 200], [right, 200], [right - 8, 310], [right, 400], [right - 4, 600], [right - 6, 650], [right - 60, 656], [left + 190, 653], [left + 140, 657], [left + 80, 652], [left, 655]], 5)

// ---------------------------------------------------------------- title ribbon

const ribbon = `
  <path d="M474 74H520V64H788V74H810L800 92L812 112H760V104H524V114H472L484 92Z" fill="#5a3a20" opacity=".35" transform="translate(-2 4)" filter="url(#soft)"/>
  ${[1, -1].map((s) => `<g transform="translate(640 0) scale(${s} 1)">
    ${shaded('M-170 69.5L-118 69.5V110.5L-171 110.5L-157 90Z', 'url(#tail)', INK.paper, patch('M-146 60H-110V114H-146Z', '#b98d58', 0.35), 1.5)}
    ${shaded('M-143 98L-118 110.5V96H-143Z', '#a57a4c', INK.paper, '', 1.5)}</g>`).join('')}
  ${shaded('M496.5 58.5L783.5 58.5L783.5 98.5L496.5 98.5Z', 'url(#band)', INK.paper, '', 1.6)}
  <path d="M502 63.5H778V93.5H502Z" fill="none" stroke="#c9a675" stroke-width="1"/>`

const ribbonDefs = softFilter(2.5) + gradient('tail', [[0, '#ecd5aa'], [1, '#dcbf8e']]) + gradient('band', [[0, '#fdf4df'], [0.7, '#f7e8c9'], [1, '#eed8ae']])

/** Ordered from back to front, in 1280x720 stage units. Only one of the rivers is shown at a time. */
export const mapScene: Layer[] = [
  layer('paper', 0, 0, 1280, 720, paper(), paperDefs),
  layer('land', 70, 100, 1140, 590, land, landDefs),
  layer('riverLeft', 80, 300, 290, 390, `<g mask="url(#fade)">${riverL}</g>`, waterDefs + riverFade(80, 370)),
  layer('riverRight', 910, 290, 290, 400, `<g mask="url(#fade)">${riverR}</g>`, waterDefs + gradient('foot', [[0, '#b7da83'], [0.5, '#bfdf8b'], [1, '#c1e08d00']]) + gradient('fall', [[0, '#a9e0ef'], [0.5, '#c9eef7'], [1, '#eafaff']]) + riverFade(914, 1186)),
  layer('ribbon', 462, 50, 356, 72, ribbon, ribbonDefs),
]
