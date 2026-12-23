import { gradient, nib, patch, radial, shaded, svg } from './rig'

// Everything is drawn in 1280x720 stage units. Light comes from above, slightly from the right.
// Far things are pale and have a thin outline or none; only the front trees and bushes are dark.

type Point = [x: number, y: number]
type Oval = [x: number, y: number, rx: number, ry: number]

/** Colours of one kind of foliage, from the deepest shadow to the brightest leaves. */
interface Leaves {
  ink: string
  deep: string
  shade: string
  mid: string
  light: string
  glow: string
}

const FRONT: Leaves = { ink: '#25583f', deep: '#2f7355', shade: '#428d58', mid: '#61ab52', light: '#86c65b', glow: '#b0df72' }
const HEDGE: Leaves = { ink: '#2a604a', deep: '#35775b', shade: '#46905f', mid: '#5fa960', light: '#82c169', glow: '#a9d87b' }
const MIDDLE: Leaves = { ink: '#649d78', deep: '#64a688', shade: '#7bb985', mid: '#93ca84', light: '#aeda8c', glow: '#c9e89e' }
const CORNER: Leaves = { ink: '#1d4d42', deep: '#25604f', shade: '#2f7356', mid: '#40895a', light: '#5aa35e', glow: '#7dbd68' }
const HAZE: Leaves = { ink: '#74b294', deep: '#82c09e', shade: '#8cc7a4', mid: '#9ad0a5', light: '#a8d9a9', glow: '#a8d9a9' }
const BARK = { ink: '#54331f', shade: '#6f452c', light: '#c08a58' }

const f = (v: number) => v.toFixed(1)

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

// ---------------------------------------------------------------- foliage

/** Smooth closed curve through the points. */
function smooth(points: Point[]): Point[] {
  return points.flatMap((p1, i) => {
    const at = (n: number) => points[(i + n + points.length) % points.length]
    const [p0, p2, p3] = [at(-1), at(1), at(2)]
    const mix = (k: 0 | 1, t: number) =>
      0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)
    return Array.from({ length: 24 }, (_, n): Point => [mix(0, n / 24), mix(1, n / 24)])
  })
}

/** Closed shape through the points (clockwise) with a scalloped, leafy edge. Bumps are `from` to `to` wide. */
function leafy(points: Point[], from: number, to: number, seed: number): string {
  const rnd = random(seed)
  const curve = smooth(points)
  let last = curve[0]
  let d = `M${f(last[0])} ${f(last[1])}`
  let size = rnd(from, to)
  const bump = (p: Point) => {
    const r = Math.hypot(p[0] - last[0], p[1] - last[1]) * rnd(0.52, 0.62)
    d += `A${f(r)} ${f(r)} 0 0 1 ${f(p[0])} ${f(p[1])}`
    last = p
    size = rnd(from, to)
  }
  for (const p of curve) if (Math.hypot(p[0] - last[0], p[1] - last[1]) >= size) bump(p)
  bump(curve[0])
  return `${d}Z`
}

/** Patch of grass in another tone (clockwise points). Blades stick out along its upper edge. */
function turf(points: Point[], blade: number, seed: number): string {
  const rnd = random(seed)
  const curve = smooth(points)
  let d = `M${curve.map((p) => p.map(f).join(' ')).join('L')}Z`
  let next = curve[0][0]
  curve.forEach(([x, y], i) => {
    const [x2, y2] = curve[(i + 1) % curve.length]
    // The upper edge runs to the right, because the points go clockwise.
    if (x2 <= x || x < next || Math.abs(y2 - y) > (x2 - x) * 1.6) return
    for (let b = 0; b < 3; b++) {
      const [bx, h, w] = [x + b * blade * 0.42, blade * rnd(0.5, 1), blade * 0.2]
      const by = y + ((y2 - y) / (x2 - x)) * (bx - x) + 2
      d += `M${f(bx - w)} ${f(by)}Q${f(bx - w * 0.4)} ${f(by - h * 0.6)} ${f(bx + (b - 1) * w * 1.4)} ${f(by - h)}Q${f(bx + w)} ${f(by - h * 0.5)} ${f(bx + w)} ${f(by)}Z`
    }
    next = x + blade * rnd(1.5, 4.5)
  })
  return d
}

const ring = ([x, y, rx, ry]: Oval, rnd: () => number): Point[] =>
  Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2
    const r = 0.88 + rnd() * 0.24
    return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]
  })

/** One leaf with a pointed tip, as path data. */
function leaf(x: number, y: number, length: number, width: number, angle: number): string {
  const [c, s] = [Math.cos(angle), Math.sin(angle)]
  const at = (along: number, side: number) => `${f(x + c * along * length - s * side * width)} ${f(y + s * along * length + c * side * width)}`
  return `M${at(0, 0)}C${at(0.25, -0.75)} ${at(0.75, -0.55)} ${at(1, 0)}C${at(0.75, 0.55)} ${at(0.25, 0.75)} ${at(0, 0)}Z`
}

/** Clump of leaves: dark underneath, light on top, with loose leaves on it. `size` is the width of a leaf bump. */
function clump(oval: Oval, c: Leaves, size: number, seed: number): string {
  const rnd = random(seed)
  const [x, y, rx, ry] = oval
  const blob = (dx: number, dy: number, k: number, s: number) => leafy(ring([x + rx * dx, y + ry * dy, rx * k, ry * k], rnd), size * s, size * s * 1.7, seed + k * 10)
  const loose = (n: number, y0: number, y1: number) =>
    Array.from({ length: n }, () => {
      const a = rnd(-0.75, 0.85)
      return leaf(x + a * rx, y + rnd(y0, y1) * ry * Math.sqrt(1 - a * a * 0.8), size * rnd(0.55, 0.85), size * rnd(0.3, 0.45), rnd(0.5, 2.4))
    }).join('')
  return `
    <path d="${blob(-0.05, 0.16, 1, 1)}" fill="${c.shade}" opacity=".8"/>
    <path d="${blob(0, 0, 0.96, 1)}" fill="${c.mid}"/>
    <path d="${blob(0.1, -0.2, 0.74, 0.8)}" fill="${c.light}"/>
    <path d="${blob(0.2, -0.4, 0.42, 0.65)}" fill="${c.glow}" opacity=".75"/>
    <path d="${loose(6, 0.45, 0.85)}" fill="${c.shade}"/>
    <path d="${loose(5, 0.1, 0.5)}" fill="${c.light}"/>
    <path d="${loose(4, -0.5, -0.05)}" fill="${c.glow}"/>`
}

/** Little line of leaf edges, like a pen note inside the foliage. */
const curl = (x: number, y: number, s: number, c: Leaves) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M4 -9 a8 8 0 0 0 -2 13 a8 8 0 0 0 13 3 a7 7 0 0 0 12 -1 a5 5 0 0 0 7 -3" fill="none" stroke="${c.ink}" stroke-width="${f(1.5 / s)}" stroke-linecap="round" opacity=".55"/>`

/** The light comes from above, so the same edge moved up leaves only the underside in shadow. */
const lit = (edge: string, c: Leaves, size: number) =>
  `<path d="${edge}" transform="translate(${f(size * 0.15)} ${f(size * -0.75)})" fill="${c.mid}"/>`

function foliage(outline: Point[], clumps: Oval[], c: Leaves, o: { size: number; seed: number; line: number; curls?: [number, number, number][] }): string {
  const edge = leafy(outline, o.size, o.size * 1.9, o.seed)
  return shaded(
    edge, c.shade, c.ink,
    lit(edge, c, o.size) + clumps.map((oval, i) => clump(oval, c, o.size, o.seed * 31 + i * 7)).join('') + (o.curls ?? []).map(([x, y, s]) => curl(x, y, s, c)).join(''),
    o.line,
  )
}

// ---------------------------------------------------------------- small plants

/** Tapered grass blades fanning out from one spot. */
function tuft(x: number, y: number, s: number, fill: string, seed: number, ink = 'none'): string {
  const rnd = random(seed)
  const d = [-1, -0.55, 0.05, 0.5, 1].map((lean) => {
    const h = (26 - Math.abs(lean) * 11 + rnd(-3, 3)) * s
    const [bx, tx, w] = [x + lean * 5 * s, x + lean * 19 * s + rnd(-2, 2) * s, 2.4 * s]
    const foot = y + (1 - lean * lean) * 3.5 * s
    return `M${f(bx)} ${f(foot)}Q${f(bx - w * 1.9)} ${f(y - h * 0.5)} ${f(tx)} ${f(y - h)}Q${f(bx + w * 1.9)} ${f(y - h * 0.4)} ${f(bx)} ${f(foot)}Z`
  })
  const shine = [0.05, 0.5].map((lean) => leaf(x + lean * 5 * s, y, 19 * s, 2.6 * s, -Math.PI / 2 + lean * 0.75)).join('')
  const blades = d.join('')
  // The outline goes underneath, so the blades melt together at the foot.
  const outline = ink === 'none' ? '' : `<path d="${blades}" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>`
  return `${outline}<path d="${blades}" fill="${fill}"/><path d="${shine}" fill="#d9f59a" opacity=".38"/>`
}

/** Five-petal flower. A flower on the ground is squashed, because we look at it from the side. */
function flower(x: number, y: number, r: number, [petal, shade, ink]: string[], squash = 1, turn = 0): string {
  const petals = [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a + turn})"><path d="M0 0C-7 -3 -7 -12 -2 -12.5Q0 -11 2 -12.5C7 -12 7 -3 0 0Z" fill="${petal}" stroke="${ink}" stroke-width="1.3" stroke-linejoin="round"/><path d="M0 -1Q-3 -4 0 -7.5Q3 -4 0 -1Z" fill="${shade}"/></g>`)
  const leaves = squash < 0.9 ? `<path d="${leaf(x, y + r * 0.2, r * 1.5, r * 0.5, 2.7)}${leaf(x, y + r * 0.2, r * 1.4, r * 0.5, 0.5)}" fill="#64a64c"/>` : ''
  return `${leaves}<g transform="translate(${x} ${y}) scale(${f(r / 12)} ${((r / 12) * squash).toFixed(2)})">${petals.join('')}<circle r="3.4" fill="#ffd865" stroke="#c98a35" stroke-width="1"/><circle cx="1" cy="-1" r="1.2" fill="#fff3bf"/></g>`
}
const PINK = ['#ffa9ad', '#f27f8f', '#b2505f']
const GOLD = ['#ffd27a', '#f5ab50', '#a86a2e']
const WHITE = ['#fffdf4', '#e6e3cf', '#8f9f77']
const BLUE = ['#b5dcfb', '#83b8ec', '#4f7fae']
const LILAC = ['#cfc3f2', '#a897dd', '#6a5c9c']

/** Soft shadow on the grass. */
const ground = (x: number, y: number, rx: number, ry: number, a = 1) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#onGrass)" opacity="${a}"/>`
const onGrass = radial('onGrass', [[0, '#2f6b45', 0.6], [0.6, '#3a7a48', 0.38], [1, '#3a7a48', 0]])

// ---------------------------------------------------------------- layers

export interface Layer {
  name: string
  x: number
  y: number
  w: number
  h: number
  svg: string
}

/** A box on the stage. The drawing inside uses stage coordinates as well. */
const layer = (name: string, x: number, y: number, w: number, h: number, body: string, defs = ''): Layer => ({
  name,
  x,
  y,
  w,
  h,
  svg: svg(`${x} ${y} ${w} ${h}`, w * 1.5, h * 1.5, defs, body),
})

/** Full width plus a margin, so screen shake never shows an edge. */
const wide = (name: string, y: number, h: number, body: string, defs = '') => layer(name, -24, y, 1328, h, body, defs)

// ---- sky

const cloudDefs = `<linearGradient id="cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#f3fbff"/><stop offset="1" stop-color="#d9f1fc" stop-opacity=".25"/></linearGradient>
  <linearGradient id="lobe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c3e2f4"/><stop offset="1" stop-color="#d9f0fb" stop-opacity="0"/></linearGradient>`

function cloud(x: number, y: number, s: number, seed: number): string {
  const top = leafy([[-122, 30], [-98, 8], [-60, 0], [-42, -32], [0, -50], [42, -36], [58, -6], [94, 2], [126, 30], [70, 38], [0, 40], [-70, 38]], 28, 52, seed)
  return `<g transform="translate(${x} ${y}) scale(${s})">${shaded(top, 'url(#cloud)', 'none', `
    <path d="${leafy([[-92, 60], [-70, 26], [-34, 22], [-14, -6], [22, -12], [48, 10], [58, 34], [40, 60]], 26, 44, seed + 1)}" fill="url(#lobe)" opacity=".8"/>
    <path d="${leafy([[20, 70], [38, 28], [70, 16], [104, 26], [130, 50], [100, 70]], 22, 36, seed + 2)}" fill="url(#lobe)" opacity=".6"/>`, 0)}</g>`
}

// ---- trees

const barkDefs = gradient('bark', [[0, '#80512f'], [0.45, '#a06a40'], [0.75, '#b57d4c'], [1, '#94603a']], 'h') + onGrass

const midBark = gradient('midBark', [[0, '#a5846f'], [0.6, '#c0a084'], [1, '#b08d74']], 'h') + onGrass

const treeL = {
  back: [[-60, 70], [140, 60], [270, 90], [282, 146], [240, 182], [196, 196], [150, 180], [100, 180], [56, 196], [6, 188], [-60, 198]] as Point[],
  front: [[-60, -60], [110, -75], [240, -55], [300, -5], [312, 66], [290, 116], [246, 146], [196, 138], [150, 130], [104, 146], [50, 160], [-10, 160], [-60, 150]] as Point[],
}
const treeR = {
  back: [[1012, 90], [1150, 60], [1340, 80], [1340, 196], [1286, 188], [1236, 198], [1190, 180], [1140, 182], [1088, 196], [1040, 180], [1014, 146]] as Point[],
  front: [[984, -10], [1040, -58], [1180, -75], [1340, -60], [1340, 152], [1290, 158], [1240, 148], [1200, 132], [1150, 128], [1100, 148], [1050, 150], [1000, 126], [974, 88], [974, 40]] as Point[],
}

const TRUNK_L =
  'M44 136 L64 128 C72 154 84 172 95 188 C96 164 93 142 90 112 L144 112 C140 142 139 160 140 188 C158 170 172 152 181 126 L193 128 C191 140 189 146 186 153 C194 149 202 143 212 134 L219 143 C190 162 168 184 154 214 C144 236 142 264 144 296 C146 324 156 346 186 372 C168 378 156 374 148 367 C144 376 136 381 126 379 C120 372 113 373 106 379 C96 383 88 381 84 375 C74 381 62 381 48 379 C66 362 74 330 76 300 C79 262 82 234 76 210 C70 186 56 160 44 136Z'
const TRUNK_R =
  'M1090 140 L1100 130 C1108 138 1114 143 1121 147 C1119 141 1117 134 1117 126 L1128 122 C1134 148 1144 164 1156 178 C1155 156 1152 138 1150 112 L1206 112 C1203 142 1202 162 1204 190 C1214 172 1226 154 1230 128 L1246 132 C1240 162 1224 188 1216 214 C1210 240 1210 268 1214 298 C1218 328 1228 352 1246 376 C1232 382 1220 380 1212 373 C1206 382 1194 384 1186 377 C1178 372 1172 376 1164 381 C1154 382 1148 378 1144 374 C1132 380 1118 380 1106 376 C1134 356 1148 332 1152 300 C1155 264 1156 236 1149 214 C1138 184 1118 160 1090 140Z'

/** Shadow of the canopy, bark lines and light on a big trunk. `x` is the middle of the trunk. */
const bark = (x: number, seed: number, [kx, ky, k]: [number, number, number]) => `
  <path d="M${x - 90} 110 L${x - 60} 110 C${x - 34} 170 ${x - 10} 220 ${x - 18} 310 C${x - 22} 344 ${x - 34} 366 ${x - 50} 384 H${x - 90}Z" fill="${BARK.shade}" opacity=".6"/>
  <path d="${leafy([[x - 90, 100], [x + 120, 100], [x + 110, 176], [x + 40, 192], [x + 6, 214], [x - 26, 206], [x - 60, 190], [x - 90, 170]], 14, 24, seed)}" fill="#4a3026" opacity=".5"/>
  ${nib([x + 14, 216], [x + 24, 262], [x + 16, 330], 6, BARK.light, 0.8)}
  ${nib([x + 24, 250], [x + 28, 292], [x + 34, 340], 3, '#dba873', 0.7)}
  ${nib([x - 18, 220], [x - 8, 270], [x - 20, 338], 3, BARK.ink, 0.55)}
  ${nib([x + 2, 300], [x + 4, 334], [x - 8, 366], 2.6, BARK.ink, 0.5)}
  ${nib([x + 22, 300], [x + 22, 336], [x + 38, 362], 2.4, BARK.ink, 0.5)}
  ${nib([x - 28, 250], [x - 24, 290], [x - 34, 336], 2.4, BARK.ink, 0.45)}
  ${nib([x - 6, 210], [x - 4, 226], [x - 8, 240], 2, BARK.ink, 0.5)}
  <g transform="translate(${kx} ${ky}) scale(${k})">
    <path d="M-1 -22C8 -19 9 12 1 21C-8 15 -9 -16 -1 -22Z" fill="#8a5735" stroke="${BARK.ink}" stroke-width="1.4"/>
    <path d="M0 -13C4 -10 5 5 1 12C-4 7 -4 -8 0 -13Z" fill="#5d3a24"/>
    ${nib([9, -26], [17, 0], [8, 27], 1.6, BARK.ink, 0.5)}${nib([-9, -24], [-15, 0], [-8, 24], 1.4, BARK.ink, 0.4)}
  </g>`

const MID_TRUNK =
  'M-36 212 L-27 206 C-22 226 -14 238 -9 246 C-9 232 -10 220 -11 206 L13 206 C13 222 12 236 13 246 C20 236 26 224 29 206 L39 210 C33 236 19 254 17 276 C15 304 17 328 30 347 C20 351 12 348 6 347 C-2 351 -14 350 -30 347 C-19 330 -16 302 -17 276 C-18 256 -30 238 -36 212Z'

const midTree = (x: number, back: Point[], front: Point[], clumps: Oval[], seed: number) => `
  ${ground(x, 349, 62, 9, 0.8)}
  ${foliage(back, [], { ...MIDDLE, shade: MIDDLE.deep, mid: '#6eae89' }, { size: 13, seed: seed + 1, line: 1.3 })}
  <g transform="translate(${x} 0)">${shaded(MID_TRUNK, 'url(#midBark)', '#8a6b5b', `
    ${patch('M-40 200 H-4 C-10 260 -6 310 -14 350 H-40Z', '#8a6a5e', 0.4)}
    ${patch(leafy([[-50, 190], [50, 190], [44, 246], [10, 262], [-20, 256], [-50, 240]], 9, 15, seed + 2), '#6f6158', 0.45)}
    ${nib([4, 268], [8, 300], [6, 334], 2.6, '#d9bd9d', 0.8)}${nib([-6, 272], [-3, 300], [-9, 332], 1.6, '#80624f', 0.6)}${nib([10, 288], [9, 312], [15, 338], 1.4, '#80624f', 0.5)}`, 1.4)}</g>
  ${foliage(front, clumps, MIDDLE, { size: 12, seed, line: 1.4 })}
  ${tuft(x - 28, 350, 0.55, '#7fb95c', seed)}${tuft(x + 24, 351, 0.5, '#7fb95c', seed + 3)}`

// ---- grass

function meadow(): string {
  const rnd = random(5)
  const strokes: Record<'dark' | 'light', string> = { dark: '', light: '' }
  for (let i = 0; i < 230; i++) {
    const [x, y] = [rnd(-20, 1300), 352 + rnd() ** 1.3 * 370]
    const calm = (x > 250 && x < 1010 && y < 495) || (x > 260 && x < 1030 && y > 510)
    if (calm && rnd() < 0.72) continue
    const s = 0.45 + (y - 350) / 520
    const tone = rnd() < 0.55 ? 'dark' : 'light'
    for (let b = 0; b < 3; b++) {
      const [bx, h, lean] = [x + b * 6 * s, rnd(5, 10) * s, (b - 1) * 3 * s]
      strokes[tone] += `M${f(bx - s)} ${f(y)}Q${f(bx)} ${f(y - h * 0.6)} ${f(bx + lean)} ${f(y - h)}Q${f(bx + s * 1.4)} ${f(y - h * 0.4)} ${f(bx + s)} ${f(y)}Z`
    }
  }
  return `<path d="${strokes.dark}" fill="#6fae4c" opacity=".55"/><path d="${strokes.light}" fill="#d3f09a" opacity=".6"/>`
}

// ---- corner bushes

/** Big leaves that stick out of the edge of a corner bush: x, y, length, angle in degrees. */
const sprays = (list: [number, number, number, number][]) =>
  list.map(([x, y, length, deg]) => {
    const a = (deg * Math.PI) / 180
    const tip = (k: number, side: number): Point => [x + Math.cos(a) * length * k - Math.sin(a) * side, y + Math.sin(a) * length * k + Math.cos(a) * side]
    const d = leaf(x, y, length, length * 0.36, a)
    return shaded(d, CORNER.mid, CORNER.ink, `
      <path d="M${tip(0, 0).map(f)} Q${tip(0.5, 2).map(f)} ${tip(1, 0).map(f)} L${tip(0.8, 30).map(f)} L${tip(0, 30).map(f)}Z" fill="${deg < -90 ? CORNER.shade : CORNER.light}" opacity=".8"/>
      ${nib(tip(0.1, 0), tip(0.5, 2), tip(0.92, 0), 1.2, CORNER.ink, 0.5)}`, 1.8)
  }).join('')

/** Lit leaves follow the edge; the middle stays calm and dark, because the pile icons sit on it. */
function cornerBush(edge: Point[], clumps: Oval[], core: Point[], seed: number): string {
  const rnd = random(seed)
  const [cx, cy] = core[0]
  const inner = Array.from({ length: 16 }, () => leaf(cx + rnd(-90, 90), cy + rnd(-10, 90), rnd(12, 20), rnd(5, 8), rnd(-2.6, -0.5))).join('')
  const outline = leafy(edge, 15, 28, seed)
  return shaded(outline, CORNER.shade, CORNER.ink, `
    ${lit(outline, CORNER, 15)}
    ${clumps.map((oval, i) => clump(oval, CORNER, 14, seed + i * 7)).join('')}
    <path d="${leafy(core, 18, 30, seed + 3)}" fill="${CORNER.shade}"/><path d="${leafy(core.map(([x, y]): Point => [x, y + 26]), 18, 30, seed + 4)}" fill="${CORNER.deep}" opacity=".6"/>
    <path d="${inner}" fill="${CORNER.mid}" opacity=".45"/>`, 2)
}

/** Ordered from back to front, in 1280x720 stage units. */
export const scenery: Layer[] = [
  wide(
    'sky', -24, 424,
    `<rect x="-24" y="-24" width="1328" height="424" fill="url(#sky)"/><ellipse cx="720" cy="330" rx="620" ry="210" fill="url(#haze)"/>
     <path d="M420 66Q520 50 640 60Q560 64 500 72Q460 76 420 66Z" fill="url(#wisp)"/><path d="M600 150Q690 138 790 146Q720 150 670 157Q630 160 600 150Z" fill="url(#wisp)"/>`,
    gradient('sky', [[0, '#55b3ee'], [0.55, '#9adbf8'], [1, '#d8f4fb']]) + '<linearGradient id="wisp"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' + radial('haze', [[0, '#f2fdff', 0.75], [1, '#f2fdff', 0]]),
  ),
  layer('cloud1', 310, 66, 240, 116, cloud(430, 124, 0.82, 3), cloudDefs),
  layer('cloud2', 760, 66, 280, 130, cloud(900, 138, 0.98, 8), cloudDefs),
  wide(
    'hills', 200, 200,
    `<path d="M430 350 C540 300 610 236 712 236 C800 236 850 290 1010 350Z" fill="url(#mountain)"/>
     <path d="${leafy([[640, 296], [676, 276], [716, 282], [752, 300], [720, 316], [668, 314]], 9, 16, 13)}${leafy([[768, 280], [800, 276], [830, 296], [800, 304]], 8, 14, 15)}" fill="#8ccdc0" opacity=".55"/>
     <path d="${leafy([[560, 360], [610, 328], [690, 326], [760, 334], [840, 318], [900, 330], [930, 360]], 16, 26, 14)}" fill="#a5dac8" opacity=".8"/>
     <path d="M-24 262 C140 250 330 268 470 306 C560 330 620 340 700 350 H-24Z" fill="url(#slope)"/>
     <path d="M1304 280 C1180 276 1020 300 820 348 H1304Z" fill="url(#slope)"/>
     <path d="M-24 262 C140 250 330 268 470 306 C560 330 620 340 700 350" fill="none" stroke="#7dba8b" stroke-width="1.2" opacity=".7"/>`,
    gradient('mountain', [[0, '#7cc2bb'], [1, '#aadfce']]) + gradient('slope', [[0, '#a5d79a'], [1, '#c3e69c']]),
  ),
  wide(
    'farTrees', 150, 210,
    `${[[36, 1], [166, 0.9], [1104, 0.9], [1244, 1]].map(([x, s]) => `<path transform="translate(${x} 292) scale(${s})" d="M-24 -74 L-18 -78 L-9 -64 L-8 -82 H9 L9 -64 L20 -80 L26 -75 L12 -48 Q9 -20 15 2 H-14 Q-9 -20 -11 -48Z" fill="url(#farBark)"/>`).join('')}
     ${foliage([[-50, 150], [90, 150], [200, 168], [214, 206], [180, 226], [130, 218], [90, 232], [30, 222], [-50, 232]], [], { ...HAZE, shade: '#8ecabb', mid: '#9ad2c0', ink: '#78b8ac' }, { size: 13, seed: 41, line: 1 })}
     ${foliage([[1070, 180], [1120, 155], [1330, 150], [1330, 236], [1270, 226], [1220, 232], [1160, 224], [1100, 236], [1068, 214]], [], { ...HAZE, shade: '#8ecabb', mid: '#9ad2c0', ink: '#78b8ac' }, { size: 13, seed: 44, line: 1 })}
     ${[[514, 228, 1], [470, 258, 0.6]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${shaded(leafy([[0, 0], [14, 16], [18, 36], [28, 58], [30, 78], [0, 84], [-30, 78], [-28, 58], [-18, 36], [-13, 16]], 9, 14, x), '#7cbd9c', '#69aa90', patch('M0 -5 L40 90 H4 Q12 40 0 -5Z', '#a3d6a5', 0.6), 1.2)}</g>`).join('')}
     <path d="M551 300 h7 l2 32 h-11z" fill="#a39a80"/>${foliage([[554, 266], [570, 278], [573, 298], [560, 310], [544, 309], [535, 296], [540, 276]], [[559, 284, 14, 15]], { ...HAZE, shade: '#86c39b', mid: '#97cf9f' }, { size: 7, seed: 12, line: 1 })}
     ${foliage([[-50, 262], [30, 248], [100, 262], [190, 252], [250, 268], [280, 300], [280, 360], [-50, 360]], [[30, 272, 50, 20], [200, 276, 52, 20]], HAZE, { size: 13, seed: 51, line: 1 })}
     ${foliage([[575, 316], [600, 302], [626, 312], [646, 330], [650, 360], [570, 360]], [], { ...HAZE, shade: '#96cfad', ink: '#80bd9e' }, { size: 9, seed: 53, line: 1 })}
     ${foliage([[772, 330], [800, 314], [826, 310], [846, 286], [890, 268], [930, 282], [960, 292], [1010, 276], [1060, 284], [1120, 270], [1200, 262], [1330, 268], [1330, 360], [766, 360]], [[884, 294, 40, 20], [1000, 300, 44, 18], [1210, 286, 60, 20], [812, 330, 26, 13]], HAZE, { size: 12, seed: 55, line: 1 })}`,
    gradient('farBark', [[0, '#a5a19c'], [1, '#bdb0a4']]),
  ),
  wide(
    'ground', 330, 414,
    `<path d="M-24 345 C240 338 480 343 660 344 C880 340 1080 341 1304 345 V744 H-24Z" fill="url(#grass)"/>
     <path d="M-24 345 C240 338 480 343 660 344 C880 340 1080 341 1304 345 V352 C1000 346 300 346 -24 352Z" fill="#7fbf62" opacity=".5"/>
     <path d="${turf([[-60, 384], [120, 372], [330, 366], [480, 372], [420, 382], [250, 388], [60, 404], [-60, 408]], 7, 14)}" fill="#8cc75f" opacity=".55"/>
     <path d="${turf([[700, 386], [820, 372], [960, 366], [1160, 374], [1340, 384], [1340, 410], [1160, 398], [980, 384], [840, 390]], 7, 18)}" fill="#8cc75f" opacity=".5"/>
     <path d="${turf([[70, 478], [220, 458], [290, 428], [420, 424], [560, 402], [700, 408], [860, 398], [980, 420], [1100, 426], [1210, 456], [1150, 480], [1190, 512], [1060, 560], [960, 640], [320, 640], [230, 560], [100, 518]], 11, 6)}" fill="url(#clearing)"/>
     <path d="${turf([[330, 470], [470, 446], [640, 436], [820, 442], [930, 462], [880, 484], [760, 504], [560, 508], [400, 496]], 10, 19)}" fill="#dcf39a" opacity=".32"/>
     <path d="${turf([[-60, 420], [40, 396], [150, 392], [262, 404], [214, 416], [130, 432], [40, 446], [-60, 468]], 9, 15)}" fill="#6fb057" opacity=".5"/>
     <path d="${turf([[1340, 470], [1250, 446], [1150, 434], [1060, 416], [1040, 402], [1130, 392], [1250, 396], [1340, 420]], 9, 16)}" fill="#6fb057" opacity=".5"/>
     <path d="${turf([[-60, 520], [60, 528], [170, 526], [290, 552], [430, 556], [560, 578], [720, 574], [840, 584], [960, 556], [1080, 548], [1180, 526], [1340, 524], [1340, 800], [-60, 800]], 13, 20)}" fill="url(#middle)"/>
     <path d="${turf([[-60, 566], [60, 562], [190, 590], [300, 598], [460, 636], [640, 650], [820, 638], [960, 606], [1090, 588], [1220, 560], [1340, 562], [1340, 800], [-60, 800]], 15, 17)}" fill="url(#near)"/>
     ${meadow()}
     ${tuft(240, 512, 0.95, '#6cad50', 1)}${tuft(196, 622, 1.2, '#589a48', 2)}${tuft(1050, 600, 1.15, '#589a48', 3)}${tuft(534, 432, 0.7, '#8bc55f', 4)}${tuft(730, 414, 0.6, '#8bc55f', 5)}${tuft(1022, 498, 0.9, '#6cad50', 6)}${tuft(100, 462, 0.9, '#6cad50', 7)}${tuft(1106, 456, 0.85, '#6cad50', 8)}${tuft(1254, 492, 1, '#6cad50', 9)}${tuft(600, 372, 0.45, '#8bc55f', 10)}${tuft(40, 540, 1, '#589a48', 11)}
     ${flower(68, 428, 9, WHITE, 0.65)}${flower(206, 412, 10, PINK, 0.65, 20)}${flower(238, 604, 12, BLUE, 0.7, 10)}${flower(1066, 410, 9, GOLD, 0.65)}${flower(1192, 434, 10, WHITE, 0.65, 30)}${flower(1092, 616, 11, GOLD, 0.7, 12)}${flower(1038, 664, 13, PINK, 0.72)}${flower(646, 398, 6, WHITE, 0.65)}${flower(62, 500, 9, WHITE, 0.65, 40)}`,
    gradient('grass', [[0, '#a8d873'], [0.35, '#9fd468'], [1, '#79b954']]) + radial('clearing', [[0, '#cfec88', 0.95], [0.6, '#c8e883', 0.8], [1, '#bfe27c', 0.3]]) + gradient('middle', [[0, '#97cf64'], [1, '#7dba56']]) + gradient('near', [[0, '#7dbc58'], [1, '#5f9f4c']]),
  ),
  layer(
    'midTreeL', 176, 76, 240, 290,
    midTree(
      294,
      [[200, 170], [294, 150], [386, 170], [382, 226], [344, 247], [300, 236], [258, 250], [214, 236], [198, 206]],
      [[204, 166], [208, 124], [246, 98], [304, 90], [354, 108], [372, 146], [388, 182], [372, 214], [334, 222], [294, 212], [252, 224], [212, 210], [196, 188]],
      [[234, 190, 40, 24], [348, 184, 40, 28], [290, 184, 42, 26], [240, 142, 38, 34], [338, 136, 38, 30], [292, 124, 48, 32]], 61,
    ),
    midBark,
  ),
  layer(
    'midTreeR', 904, 96, 240, 270,
    midTree(
      1020,
      [[928, 180], [1020, 160], [1112, 176], [1116, 220], [1074, 249], [1026, 238], [988, 252], [944, 238], [926, 212]],
      [[930, 176], [938, 146], [968, 116], [1020, 106], [1074, 118], [1100, 152], [1114, 190], [1098, 216], [1060, 224], [1020, 212], [980, 226], [940, 214], [924, 194]],
      [[960, 194, 38, 24], [1078, 190, 38, 26], [1018, 190, 44, 24], [968, 150, 36, 32], [1066, 144, 36, 28], [1016, 134, 46, 30]], 71,
    ),
    midBark,
  ),
  layer(
    'sign', 676, 262, 130, 122,
    `${ground(742, 366, 58, 9)}
     ${shaded('M736 278 L742 273 L753 275 L755 281 L752 368 H735Z', '#a56f47', BARK.ink, `${patch('M734 270 H742 L741 370 H734Z', BARK.shade, 0.6)}${patch('M734 318 H756 V328 Q744 332 734 330Z', '#4a3026', 0.5)}${nib([748, 330], [749, 345], [748, 364], 1.4, '#c9955f', 0.9)}${nib([744, 334], [743, 350], [745, 366], 1, BARK.ink, 0.6)}`, 1.7)}
     ${shaded('M701 297 L720 281 L778 285 Q781 285 781 289 L779 299 L774 301 L780 304 L778 318 Q778 321 774 321 L722 317 Z', 'url(#plank)', BARK.ink, `
       ${patch('M700 298 L722 318 L780 322 V315 L724 310 L708 296Z', BARK.shade, 0.55)}
       ${nib([721, 284], [750, 286], [777, 288], 1.6, '#f0c48b', 0.9)}
       ${nib([712, 294], [742, 293], [772, 297], 1.1, '#7c4f30', 0.7)}${nib([716, 302], [746, 304], [770, 303], 1.3, '#7c4f30', 0.75)}${nib([726, 309], [746, 310], [774, 312], 1, '#7c4f30', 0.6)}
       <path d="M755 297 q6 -2 9 1 q-4 3 -9 -1Z" fill="#8a5936"/>`, 1.7)}
     <circle cx="744" cy="289" r="1.9" fill="#5f412f"/><circle cx="744.6" cy="288.4" r=".7" fill="#f0d2a8"/><circle cx="743" cy="312" r="1.9" fill="#5f412f"/><circle cx="743.6" cy="311.4" r=".7" fill="#f0d2a8"/>
     ${shaded('M706 342 C705 352 702 360 704 365 C709 369 718 369 721 364 C722 358 719 350 719 342Z', '#fbe9cd', '#8a6148', `${patch('M700 338 H724 V348 Q712 352 704 348Z', '#b98a6c', 0.6)}${patch('M700 340 H709 Q706 356 709 370 H700Z', '#d9b793', 0.7)}`, 1.5)}
     ${shaded('M690 343 C690 326 702 319 712 319 C723 319 733 328 732 341 C730 347 720 346 711 347 C702 348 692 349 690 343Z', 'url(#cap)', '#8a3a2c', `
       ${patch('M688 334 Q692 344 712 343 Q726 342 734 336 V350 H688Z', '#b13f35', 0.5)}
       <ellipse cx="703" cy="332" rx="3.8" ry="4.4" fill="#ffeccd"/><ellipse cx="716" cy="325" rx="3.6" ry="2.6" fill="#fff3dc"/><ellipse cx="722" cy="336" rx="3.4" ry="3.8" fill="#ffeccd"/><circle cx="711" cy="339" r="1.9" fill="#ffeccd"/><circle cx="694" cy="340" r="1.8" fill="#f6d6b4"/>
       ${nib([718, 321], [727, 325], [730, 334], 1.4, '#ffc49a', 0.9)}`, 1.6)}
     ${tuft(734, 370, 0.6, '#6fb050', 21, '#4d8a43')}${tuft(757, 370, 0.7, '#6fb050', 22, '#4d8a43')}${tuft(700, 369, 0.45, '#6fb050', 23, '#4d8a43')}`,
    gradient('plank', [[0, '#d9a066'], [1, '#b87d4c']]) + '<linearGradient id="cap" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#d4523f"/><stop offset="1" stop-color="#f58a58"/></linearGradient>' + onGrass,
  ),
  layer(
    'bushMidL', 120, 264, 200, 116,
    `${ground(222, 362, 90, 12)}
     ${foliage([[126, 312], [146, 288], [182, 276], [214, 290], [232, 312], [262, 318], [286, 344], [280, 360], [230, 362], [170, 362], [124, 360]], [[250, 344, 34, 18], [160, 340, 36, 20], [206, 338, 38, 20], [176, 304, 36, 22]], HEDGE, { size: 11, seed: 81, line: 1.6, curls: [[196, 306, 0.7]] })}
     ${nib([176, 362], [172, 348], [172, 336], 1.4, '#3f7d4c')}${nib([190, 362], [196, 344], [198, 328], 1.4, '#3f7d4c')}
     ${tuft(186, 366, 0.95, '#6fb353', 24, '#3f7d4c')}${tuft(236, 365, 0.5, '#6fb353', 25, '#3f7d4c')}
     ${flower(172, 336, 9, LILAC, 0.95, 8)}${flower(199, 327, 11, LILAC, 0.95, 30)}`,
    onGrass,
  ),
  layer(
    'bushMidR', 1000, 264, 200, 122,
    `${ground(1090, 366, 92, 12)}
     ${foliage([[1016, 352], [1030, 328], [1058, 316], [1072, 292], [1106, 280], [1144, 290], [1180, 300], [1190, 366], [1130, 368], [1070, 366], [1018, 364]], [[1046, 346, 34, 18], [1150, 342, 40, 22], [1096, 344, 38, 20], [1108, 308, 38, 22]], HEDGE, { size: 11, seed: 86, line: 1.6, curls: [[1084, 322, 0.7]] })}
     ${tuft(1102, 372, 1.35, '#6fb353', 26, '#3f7d4c')}${tuft(1046, 368, 0.5, '#6fb353', 27, '#3f7d4c')}`,
    onGrass,
  ),
  layer('treeBackL', -90, -80, 410, 292, foliage(treeL.back, [[20, 160, 60, 26], [220, 150, 56, 30], [120, 150, 50, 22]], { ...FRONT, shade: '#2c6b52', mid: '#327558', light: '#377d5a', glow: '#3d855b', deep: '#255c49' }, { size: 15, seed: 91, line: 2 })),
  layer('trunkL', 20, 100, 210, 300, `${ground(126, 376, 96, 15)}${shaded(TRUNK_L, 'url(#bark)', BARK.ink, bark(110, 7, [118, 254, 1]), 2)}${tuft(148, 382, 0.75, '#74b655', 28, '#43803f')}${tuft(98, 384, 0.6, '#74b655', 29, '#43803f')}`, barkDefs),
  layer(
    'treeL', -90, -80, 410, 292,
    foliage(treeL.front, [[0, 24, 60, 44], [10, 122, 66, 34], [226, 108, 64, 36], [112, 106, 62, 32], [270, 56, 44, 40], [30, 70, 66, 40], [180, 62, 66, 40], [100, 34, 70, 40], [240, 6, 60, 40]], FRONT, { size: 16, seed: 101, line: 2, curls: [[196, 78, 1], [128, 96, 0.8], [252, 98, 0.8], [40, 92, 0.9]] }),
  ),
  layer('treeBackR', 940, -80, 480, 292, foliage(treeR.back, [[1070, 154, 56, 28], [1270, 154, 66, 30], [1180, 150, 50, 22]], { ...FRONT, shade: '#2c6b52', mid: '#327558', light: '#377d5a', glow: '#3d855b', deep: '#255c49' }, { size: 15, seed: 95, line: 2 })),
  layer('trunkR', 1070, 100, 210, 300, `${ground(1176, 378, 98, 15)}${shaded(TRUNK_R, 'url(#bark)', BARK.ink, bark(1178, 9, [1172, 276, 0.8]), 2)}${tuft(1140, 384, 0.75, '#74b655', 30, '#43803f')}${tuft(1206, 384, 0.6, '#74b655', 31, '#43803f')}`, barkDefs),
  layer(
    'treeR', 940, -80, 480, 292,
    foliage(treeR.front, [[1290, 24, 60, 44], [1270, 120, 66, 34], [1050, 108, 60, 36], [1164, 104, 62, 32], [1010, 58, 40, 40], [1250, 70, 64, 40], [1100, 62, 64, 40], [1180, 36, 70, 40], [1040, 6, 60, 40]], FRONT, { size: 16, seed: 113, line: 2, curls: [[1086, 80, 1], [1150, 98, 0.8], [1024, 100, 0.8], [1230, 90, 0.9]] }),
  ),
  layer(
    'bushSideL', -40, 288, 190, 122,
    `${ground(56, 392, 96, 14)}
     ${foliage([[-40, 316], [0, 310], [36, 304], [62, 318], [84, 336], [104, 352], [124, 374], [118, 392], [70, 393], [20, 394], [-40, 394]], [[92, 374, 34, 18], [6, 372, 44, 22], [50, 368, 38, 20], [20, 332, 40, 24]], HEDGE, { size: 12, seed: 121, line: 1.8, curls: [[68, 346, 0.7]] })}
     ${flower(48, 340, 12, GOLD, 0.95, 10)}${flower(76, 364, 10, PINK, 0.95, 30)}
     ${tuft(40, 398, 1, '#6fb353', 32, '#3f7d4c')}${tuft(106, 397, 0.6, '#6fb353', 33, '#3f7d4c')}`,
    onGrass,
  ),
  layer(
    'bushSideR', 1146, 294, 190, 120,
    `${ground(1240, 396, 96, 14)}
     ${foliage([[1170, 378], [1184, 356], [1190, 340], [1214, 324], [1244, 316], [1280, 320], [1336, 312], [1336, 398], [1270, 398], [1220, 397], [1174, 394]], [[1206, 378, 34, 18], [1290, 376, 44, 22], [1246, 374, 38, 20], [1262, 340, 42, 24]], HEDGE, { size: 12, seed: 125, line: 1.8, curls: [[1216, 350, 0.7]] })}
     ${flower(1238, 346, 12, GOLD, 0.95, 10)}${flower(1206, 366, 10, PINK, 0.95, 30)}
     ${tuft(1234, 402, 1, '#6fb353', 34, '#3f7d4c')}${tuft(1180, 399, 0.6, '#6fb353', 35, '#3f7d4c')}`,
    onGrass,
  ),
  layer(
    'bushL', -60, 540, 350, 200,
    `${sprays([[34, 620, 48, -92], [28, 622, 42, -128], [58, 624, 46, -52], [120, 648, 34, -100], [128, 650, 56, -58], [190, 676, 38, -70], [196, 682, 34, -30], [232, 716, 30, -50]])}
     ${cornerBush(
       [[-60, 606], [-10, 602], [40, 606], [84, 620], [116, 640], [158, 648], [196, 672], [228, 700], [252, 750], [-60, 750]],
       [[-20, 628, 46, 26], [50, 632, 46, 26], [116, 664, 44, 26], [172, 682, 40, 26], [216, 722, 38, 28]],
       [[50, 652], [110, 684], [160, 712], [186, 760], [-70, 760], [-70, 644]], 131)}`,
  ),
  layer(
    'bushR', 990, 540, 350, 200,
    `${sprays([[1240, 624, 46, -88], [1248, 626, 42, -50], [1224, 628, 46, -130], [1160, 650, 34, -80], [1152, 652, 54, -122], [1092, 680, 38, -110], [1086, 686, 34, -150], [1050, 718, 30, -130]])}
     ${cornerBush(
       [[1340, 606], [1340, 750], [1030, 750], [1052, 702], [1084, 674], [1124, 652], [1164, 642], [1200, 624], [1240, 608], [1290, 604]],
       [[1300, 628, 46, 26], [1230, 634, 46, 26], [1164, 666, 44, 26], [1108, 684, 40, 26], [1064, 724, 38, 28]],
       [[1230, 654], [1350, 646], [1350, 760], [1094, 760], [1120, 714], [1170, 686]], 137)}`,
  ),
]
