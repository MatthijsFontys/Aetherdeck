import { gradient, nib, patch, radial, shaded, svg } from './rig'

// Loose landscape pieces for the run map. One unit is one stage unit. Each piece stands on the
// bottom middle of its picture, GROUND units above the edge. Light comes from the upper right, and
// we look at everything from the upper left, so the left side of a block is its shadow side.

type Point = [number, number]
const GROUND = 4
const LINE = 1

const INK = { stone: '#756e73', leaf: '#497b50', pine: '#3e7463', wood: '#704e41', cloth: '#7a5440', red: '#93504b' }

const defs = [
  radial('turf', [[0, '#8db765', 0.75], [0.55, '#97bd6e', 0.5], [1, '#a3c57c', 0]]),
  radial('contact', [[0, '#5f7d56', 0.42], [0.6, '#67855c', 0.3], [1, '#6a8660', 0]]),
  `<linearGradient id="stone" x1="0.8" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="#dcd5c9"/><stop offset="1" stop-color="#bdb5ae"/></linearGradient>`,
  gradient('round', [[0, '#9f9799'], [0.3, '#bdb5ae'], [0.72, '#ddd6ca'], [1, '#cac2b8']], 'h'),
  gradient('hollow', [[0, '#857e84'], [1, '#a19a9c']], 'h'),
  gradient('trunk', [[0, '#7f5846'], [0.7, '#ab7d5e'], [1, '#9a6e54']], 'h'),
  gradient('plank', [[0, '#d0a075'], [1, '#b98760']]),
  gradient('canvas', [[0, '#efd9ae'], [1, '#d7b481']]),
].join('')

const piece = (w: number, h: number, body: string) => svg(`0 0 ${w} ${h}`, w * 3, h * 3, defs, body)

// ---------------------------------------------------------------- helpers

const points = (list: string): Point[] => list.trim().split(/\s+/).map((p) => p.split(',').map(Number) as Point)
const n = (v: number) => +v.toFixed(1)
const shape = (list: Point[]) => `M${list.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z`
const line = (d: string, color: string, width: number, opacity = 1) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`

/** Points on a circle, in degrees. 0 is to the right and 90 is up. */
const arc = (cx: number, cy: number, r: number, from: number, to: number, steps: number) =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180
    return `${n(cx + Math.cos(a) * r)},${n(cy - Math.sin(a) * r)}`
  }).join(' ')

const mix = (a: string, b: string, t: number) =>
  `#${[1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')}`

/** Light along the upper right edge of a shape. Put it inside the shape, which cuts off the rest. */
const rim = (d: string, color = '#fffaf0', opacity = 0.6) => `<path d="${d}" transform="translate(-0.7 0.7)" fill="none" stroke="${color}" stroke-width="1.2" opacity="${opacity}"/>`

const DARK = '#a39b9f'
/** Stone with depth: the front goes clockwise, and `depth` points to its back. The first `closed` edges show no
 * depth: the left side of a round tower. */
function stone(front: string, inside = '', depth: Point = [-4, -2.4], fill = 'url(#stone)', closed = 0): string {
  const list = points(front)
  const sides = list.map((a, i) => {
    const b = list[(i + 1) % list.length]
    const out: Point = [b[1] - a[1], a[0] - b[0]]
    const len = Math.hypot(...out) || 1
    return { a, b, up: -out[1] / len, seen: i >= closed && out[0] * depth[0] + out[1] * depth[1] > 0.01 }
  })
  const left = closed ? Math.min(...list.slice(1, -1).map(([x]) => x)) : -99
  const back = ([x, y]: Point): Point => [Math.max(x + depth[0], left), y + depth[1]]
  const seen = sides.filter((s) => s.seen).map((s) => ({ ...s, d: shape([s.a, s.b, back(s.b), back(s.a)]) }))
  const creases = sides.filter((s, i) => {
    const before = sides[(i + sides.length - 1) % sides.length]
    return s.seen && before.seen && Math.abs(s.up - before.up) > 0.4
  })
  const d = shape(list)
  return [
    `<path d="${d}${seen.map((s) => s.d).join('')}" fill="${INK.stone}" stroke="${INK.stone}" stroke-width="${LINE * 2}" stroke-linejoin="round"/>`,
    ...seen.map((s) => {
      const color = mix('#989096', '#ebe5d9', Math.max(0, s.up))
      return `<path d="${s.d}" fill="${color}" stroke="${color}" stroke-width="0.4"/>`
    }),
    ...creases.map(({ a }) => line(`M${a}L${back(a)}`, INK.stone, 0.6, 0.6)),
    shaded(d, fill, '#827b7f', inside + (fill === DARK ? '' : rim(d)), 0.6),
  ].join('')
}

const block = (x: number, y: number, w: number, h: number, inside = '', depth?: Point) => stone(`${x},${y} ${x},${y - h} ${x + w},${y - h} ${x + w},${y}`, inside, depth)
const joints = (d: string) => line(d, INK.stone, 0.6, 0.42)
/** Single stones that are a little darker than the rest: "x,y,width,height". */
const bricks = (list: string) =>
  list.split(' ').map((b) => {
    const [x, y, w, h] = b.split(',').map(Number)
    return `<path d="M${x} ${y}q${w / 2} 0.6 ${w} 0v${h}q${-w / 2} 0.6 ${-w} 0Z" fill="#978f93" fill-opacity="0.3" stroke="${INK.stone}" stroke-width="0.6" stroke-opacity="0.42" stroke-linejoin="round"/>`
  }).join('')

const LEAF = 'M0 1.4Q-.4.8-1.2.6Q-.8 0-.9-.8Q-.4-.9 0-.6Q.4-.9.9-.8Q.8 0 1.2.6Q.4.8 0 1.4Z'
/** Leaves at "x,y,size", with their own outline as a group. */
function ivy(list: string): string {
  const leaves = list.trim().split(/\s+/).map((p, i) => {
    const [x, y, s] = p.split(',').map(Number)
    return { at: `translate(${x} ${y}) rotate(${(i * 67) % 150 + 100}) scale(${s})`, s, i }
  })
  return leaves.map(({ at, s }) => `<path d="${LEAF}" transform="${at}" stroke="${INK.leaf}" stroke-width="${n(1.4 / s)}" stroke-linejoin="round"/>`).join('') + leaves.map(({ at, i }) => `<path d="${LEAF}" transform="${at}" fill="${['#7db561', '#649f56', '#93c56c'][i % 3]}"/>`).join('')
}

/** Leafy outline: a bump between every two points, clockwise. */
const bumps = (list: Point[], flat = false) =>
  list.map(([x, y], i) => {
    if (!i) return `M${n(x)} ${n(y)}`
    const r = n(Math.hypot(x - list[i - 1][0], y - list[i - 1][1]) * 0.56)
    return `A${r} ${r} 0 0 1 ${n(x)} ${n(y)}`
  }).join('') + (flat ? `Q${n((list[0][0] + list[list.length - 1][0]) / 2)} ${list[0][1] + 2.4} ${list[0]}Z` : (() => {
    const [a, b] = [list[list.length - 1], list[0]]
    const r = n(Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.56)
    return `A${r} ${r} 0 0 1 ${b}Z`
  })())

interface Green { base: string; low: string; high: string }
const GREENS: Green[] = [
  { base: '#83bb66', low: '#649f58', high: '#9bcb74' },
  { base: '#74ae60', low: '#589353', high: '#8bbf6c' },
]

const foliage = (d: string, { base, low, high }: Green, light: string, shift = 'translate(2.4 -2.8)') =>
  shaded(d, low, INK.leaf, `<path d="${d}" transform="${shift}" fill="${base}" stroke="${base}" stroke-width="1.5"/>${patch(light, high, 0.75)}`, LINE)

const ring = (cx: number, cy: number, r: number, count: number, turn = 0): Point[] =>
  Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + turn
    const rr = r * (0.9 + 0.08 * Math.sin(i * 2.4 + turn * 5))
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.94]
  })

function tree(x: number, y: number, height: number, r: number, green: Green, turn: number): string {
  const cy = y - height + r
  const fork = cy + r * 0.5
  const w = r * 0.13
  const trunk = `M${n(x - w * 2)} ${y}Q${n(x - w * 0.9)} ${n(y - 3)} ${n(x - w)} ${n(fork + 3)}L${n(x - r * 0.38)} ${n(fork - r * 0.24)}L${n(x - w * 0.2)} ${n(fork)}L${n(x + w * 0.5)} ${n(cy)}L${n(x + w)} ${n(fork + 0.5)}L${n(x + r * 0.42)} ${n(fork - r * 0.16)}L${n(x + w)} ${n(fork + 4)}Q${n(x + w)} ${n(y - 3)} ${n(x + w * 2.2)} ${y}Q${x} ${y + 1} ${n(x - w * 2)} ${y}Z`
  const shade = `<ellipse cx="${x - 1}" cy="${n(cy + r * 0.2)}" rx="${r}" ry="${n(r * 1.02)}" fill="#5a3f3c" opacity="0.28"/>`
  const ticks = [[-0.5, -0.2], [-0.25, -0.55], [0.55, 0.3]].map(([dx, dy]) => nib([x + (dx - 0.13) * r, cy + dy * r], [x + dx * r, cy + (dy - 0.16) * r], [x + (dx + 0.13) * r, cy + dy * r], 0.7, green.low)).join('')
  return foliage(bumps(ring(x, cy, r, 8, turn)), green, bumps(ring(x + r * 0.46, cy - r * 0.5, r * 0.5, 6, turn))) + ticks +
    shaded(trunk, 'url(#trunk)', INK.wood, shade, LINE * 0.8)
}

function fir(x: number, y: number, w: number, h: number, tint = 0): string {
  const [low, base, high] = [['#4c8a71', '#5fa283', '#82bb94'], ['#5a957f', '#70ad92', '#90c2a5']][tint]
  const foot = y - h * 0.1
  // Every tier starts high inside the one above, so the tree keeps a full body.
  const tiers = [[1, 0.36, 0], [0.76, 0.16, 0.29], [0.5, 0, 0.58]].map(([wide, top, bottom]) => {
    const [half, tip, hem] = [(w / 2) * wide, y - h + h * 0.9 * top, foot - h * 0.9 * bottom]
    const steps = wide > 0.6 ? 5 : 4
    const drop = (at: number) => h * (0.035 - 0.05 * at * at)
    const side = `${n(tip + (hem - tip) * 0.62)}`
    let d = `M${x} ${n(tip)}Q${n(x + half * 0.42)} ${side} ${n(x + half)} ${n(hem + drop(1))}`
    for (let i = 1; i <= steps; i++) {
      const at = 1 - (2 * i) / steps
      const mid = at + 1 / steps
      d += `Q${n(x + half * mid)} ${n(hem + drop(mid) + h * (i % 2 ? 0.055 : 0.04))} ${n(x + half * at)} ${n(hem + drop(at))}`
    }
    return `${d}Q${n(x - half * 0.42)} ${side} ${x} ${n(tip)}Z`
  })
  const t = w * 0.08
  const trunk = `M${n(x - t)} ${n(foot - 2)}L${n(x - t * 1.4)} ${y}Q${x} ${y + 1} ${n(x + t * 1.4)} ${y}L${n(x + t)} ${n(foot - 2)}Z`
  return shaded(trunk, 'url(#trunk)', INK.wood, patch(`M${x - w} ${n(foot - 3)}H${x + w}V${n(foot + h * 0.06)}H${x - w}Z`, '#4f3a39', 0.4), LINE * 0.8) +
    tiers.map((d, i) => {
      const above = tiers[i + 1] ? `<path d="${tiers[i + 1]}" transform="translate(${n(-w * 0.03)} ${n(h * 0.045)})" fill="${INK.pine}" opacity="0.32"/>` : ''
      const at = foot - h * 0.9 * [0, 0.29, 0.58][i]
      const reach = (w / 2) * [1, 0.76, 0.5][i]
      const light = nib([x + reach * 0.26, at - h * 0.17], [x + reach * 0.44, at - h * 0.08], [x + reach * 0.78, at - h * 0.01], w * 0.028, high)
      return shaded(d, low, INK.pine, `<path d="${d}" transform="translate(${n(w * 0.12)} ${n(-h * 0.02)})" fill="${base}"/>${light}${above}`, LINE)
    }).join('')
}

const tuft = (x: number, y: number, s = 1) =>
  [[-3.4, 2.6], [-1.6, 4.6], [0.6, 5.4], [2.4, 3.8], [3.8, 2.2]].map(([dx, up], i) => nib([x + dx * 0.3 * s, y], [x + dx * 0.4 * s, y - up * 0.6 * s], [x + dx * s, y - up * s], 0.75 * s, ['#6d9f52', '#7fb05c'][i % 2])).join('')

const contact = (x: number, y: number, r: number, ry = 2.9) => `<ellipse cx="${n(x - r * 0.06)}" cy="${y}" rx="${n(r)}" ry="${ry}" fill="url(#contact)"/>`
/** Grass that fades out, and a shadow that falls to the left. */
const ground = (x: number, y: number, r: number) =>
  `<ellipse cx="${x}" cy="${y - 1}" rx="${r}" ry="${GROUND + 0.9}" fill="url(#turf)"/>${contact(x, y, r * 0.86)}`

/** Five petals around a yellow heart. */
const blossom = (x: number, y: number, r: number, color: string, ink: string, turn = 0) => {
  const petals = Array.from({ length: 5 }, (_, i) => {
    const a = turn + (i * Math.PI * 2) / 5
    return `<circle cx="${n(x + Math.cos(a) * r * 0.58)}" cy="${n(y + Math.sin(a) * r * 0.58)}" r="${n(r * 0.44)}"/>`
  }).join('')
  return `<g fill="${ink}" stroke="${ink}" stroke-width="${n(Math.min(1.1, r * 0.32))}">${petals}</g><g fill="${color}">${petals}</g><circle cx="${x}" cy="${y}" r="${n(r * 0.36)}" fill="#fbd569"/>`
}

// ---------------------------------------------------------------- ruins

const ruinArch = piece(90, 80, `
  ${ground(44, 76, 42)}
  ${stone('60,75 60,42 65,42 66,49 71,49.5 72,58 77,58.5 78,66 82,66.5 83,75', joints('M60 50H67M60 58.5H73M60 67H79M66 58.5V67M70 67V75'))}
  ${stone(`15,76 15,37 ${arc(37, 36, 23, 178, 130, 7)} 25.5,22.5 29.5,20 ${arc(37, 36, 23, 102, 2, 14)} 60,76 48.5,76 48.5,37 ${arc(37, 36.5, 11.5, 0, 180, 16)} 25.5,76`, `
    ${patch('M41 12L51 17L43.5 27L39 25Z', '#978f93', 0.3)}${bricks('15,50,11,9 48,59,12,8')}
    ${joints('M15 68H26M48 50H60M26 32L16 27M29 28L24 20M33 26L30 16M39 25L41 12M44 27L51 17M47.5 31L58 26')}`, [-5, -3])}
  ${block(13.5, 41, 13.5, 4.5, '', [-5, -3])}${block(47, 41, 14.5, 4.5, '', [-5, -3])}
  ${line('M27 19Q21 24 22 32T19 52', INK.leaf, 0.8)}
  ${ivy('31,17.5,1.7 28,18.5,2 25,20,2 26.5,23,1.8 22.5,23,2 20.5,26.5,1.9 24,27,1.8 21.5,30.5,1.8 19.5,34,1.5 23.5,34.5,1.6 21.5,38.5,1.6 18.5,43,1.4 21.5,46.5,1.3 19,51,1.2')}
  ${stone('66,76 64.5,70 71,68 73,74.5', '', [-3, -2])}
  ${tuft(12, 76.5)}${tuft(26, 77.3, 0.7)}${tuft(80, 77, 1.1)}${tuft(49, 77.3, 0.8)}`)

const ruinWall = piece(90, 60, `
  ${ground(45, 56, 44)}
  ${stone('4,46 4,25 9,27 9,17 15,19.5 20,21.5 20,54', joints('M4 35L20 42M9 27L20 32M12 31V38.5'), [3, -1.5], DARK)}
  ${stone('20,55 20,11 31,10 32,17 41,17.5 42,26 50,26 51,34 58,35 59,43 66,44 67,55', `
    ${bricks('28,19,9,8 36,35.5,10,8.5 50,44,9,11')}
    ${joints('M20 27H42M20 35.5H51M20 44H60M28 27V35.5M46 27V35.5M27 36V44M35 44V55')}`)}
  ${stone('70,55 69,46 77,44.5 79,53.5', '', [-3.5, -2.5])}
  ${block(80, 56, 6, 4.5, '', [-2.5, -2])}
  ${stone('9,56 7.5,49.5 15,47.5 17.5,55', '', [-3, -2])}
  ${ivy('31,14,1.7 33.5,16,1.8 37,16.5,1.9 40.5,17,1.8 35.5,19,1.7 39,20.5,1.8 42.5,21,1.7 41,24.5,1.6 44.5,25.5,1.7 48,25.5,1.5 43,28.5,1.4 38,24,1.3 42,32,1.2')}
  ${tuft(24, 57, 1.1)}${tuft(45, 57.3, 0.7)}${tuft(64, 57.5, 0.9)}${tuft(4, 56, 0.8)}`)

function column(x: number, foot: number, w: number, top: Point[]): string {
  const [l, r] = [x - w / 2, x + w / 2]
  const d = `M${l} ${foot}L${top.map(([dx, y]) => `${l + dx * w} ${y}`).join('L')}L${r} ${foot}Q${x} ${foot + 1.6} ${l} ${foot}Z`
  const flutes = [0.26, 0.5, 0.74].map((t) => line(`M${n(l + w * t)} ${foot}V${top[0][1] - 10}`, INK.stone, 0.7, 0.35)).join('')
  return shaded(d, 'url(#round)', INK.stone, flutes + rim(d), LINE) + slab(x, foot + 1.8, w * 1.35, 2.8)
}
/** Round stone disc, seen from the side. */
const slab = (x: number, y: number, w: number, h: number) => {
  const [l, r] = [x - w / 2, x + w / 2]
  const d = `M${l} ${y - h}Q${x} ${y - h - 1.6} ${r} ${y - h}V${y}Q${x} ${y + 1.6} ${l} ${y}Z`
  return shaded(d, 'url(#round)', INK.stone, rim(d), LINE * 0.9)
}

const ruinColumns = piece(84, 84, `
  ${ground(42, 80, 40)}
  ${block(8, 80, 60, 7, joints('M24 73V80M43 73V80M57 73V80'), [-4, -4])}
  ${block(13, 71, 50, 6, joints('M31 65V71M49 65V71'), [-4, -5])}
  ${column(18, 62, 9, [[0, 31], [0.3, 32], [0.45, 27.5], [0.75, 26], [1, 23]])}
  ${column(37, 62, 9, [[0, 17], [1, 17]])}
  ${slab(37, 17, 12.5, 2.8)}
  ${stone('28,13 28,6 43,5.5 45,9 49,9.5 50,13', joints('M38 6V13'), [-4, -2.5])}
  ${column(55, 62, 9, [[0, 47], [0.35, 45], [0.5, 41], [1, 39]])}
  ${ivy('33,13.5,1.7 36,12.5,1.8 39.5,13.5,1.8 42.5,14.5,1.5 38,16.5,1.8 41,18,1.7 38.5,20.5,1.6 41,23,1.5 39.5,26.5,1.3 41,30,1.1')}
  ${ivy('16,65,1.6 12.5,64,1.6 15.5,62,1.7 19,63.5,1.6 22,65,1.4 14,67.5,1.4 17.5,66.5,1.4')}
  ${stone('70,80.5 68,73 76,71 78.5,79', '', [-3.5, -2.3])}
  ${tuft(7, 81)}${tuft(47, 81.5, 0.8)}${tuft(66, 81.3, 1.1)}`)

const ruinTower = piece(100, 110, `
  ${ground(50, 106, 48)}
  <g transform="translate(50 106) scale(1.12) translate(-51 -106)">
  ${stone('68,105 68,78 74,78 75,86 82,86.5 83,95 89,95.5 90,105', joints('M66 86H76M66 95H84M72 87V95M78 95V105M70 95V105M70 79V86'))}
  ${shaded('M38 40L40 25L47 21.5L55 22.5L57 29L63 31L64.5 40L68 42L68.5 66L45 56Z', 'url(#hollow)', INK.stone, joints('M42 32H66M42 41H70M57 32V41M61.5 41V51M52 51H70M66 51V60'), LINE)}
  ${stone('28,104 31.5,49 27.5,44 27.5,24 35.5,25.5 35.5,32 42,33 42,26 49.5,26.5 49.5,37 55,38 55.5,46 61,47.5 61.5,55 66.5,56.5 67.5,66 69,67 72,104 61,106.7 50,107.3 39,106.7', `
    ${patch('M30 47Q43 53 62 51V54Q43 56 30 51Z', '#7d757c', 0.35)}
    ${bricks('41,57,9,5.5 57,69,9,6 47,38.5,8,5.5 34,81,9,6 61,90,9,6')}
    ${joints('M27 43.5Q41 48.5 56 46.5M41 57Q36 57 31 55.5M35.5 57V63M50 62.5H57M57 75Q51 76 47 75.5M66 69H70M43 87Q48 88 49 87.5M34 87Q31 87 29 86.5M38 87V94M43 94Q35 95 29 93.5M61 90L58 90M66 96V102M35.5 38V32M42 40V33')}`, [-3, -2.2], 'url(#round)', 3)}
  ${shaded('M41 76V67Q43.5 62.5 46 67V76Z', '#686169', INK.stone, patch('M41 76V67Q43 63 44 64V76Z', '#524c56', 0.6), 0.8)}
  ${shaded('M47.5 107.2V93Q47.5 84 56 84T64.5 93V106.5Q56 108 47.5 107.2Z', 'url(#stone)', INK.stone, joints('M47 94H51M47 100H51M61 94H65M61 100H65M49.5 88L53 90.5M62.5 88L59 90.5M56 84V88'), 0.8)}
  ${shaded('M50.5 107.5V94Q50.5 88 56 88T61.5 94V107Z', '#66534f', INK.stone, patch('M55 108V87H63V108Z', '#8b6d5c', 0.8), 0.8)}
  ${line('M31 44C38 54 31 64 33 72S34 82 36 87', INK.leaf, 0.8)}
  ${ivy('27.5,41,1.8 30.5,42.5,2.1 34,44,2 37.5,46,1.8 29.5,46.5,2 33,48.5,2.1 36.5,50.5,1.9 34,53.5,2 37,56,1.7 32.5,57.5,1.8 35.5,61,1.9 32,63.5,1.7 34,67.5,1.7 31.5,71.5,1.5 34.5,75.5,1.5 33.5,80.5,1.3 35.5,85.5,1.2')}
  ${ivy('56,46.5,1.5 59,47.5,1.8 62,50,1.6 60,52.5,1.8 63,55.5,1.8 66,57.5,1.6 62.5,59,1.5 65,62,1.4 63.5,65.5,1.1')}
  ${stone('15,105 13.5,98 21,96 24,104', '', [-3.5, -2.5])}
  ${block(75, 107, 8, 6, '', [-3, -2.2])}
  ${tuft(31, 107.2, 1.2)}${tuft(44, 108, 0.7)}${tuft(11, 106, 0.9)}${tuft(90, 107, 1.1)}</g>`)

// ---------------------------------------------------------------- plants

const trees = piece(90, 80, `
  ${ground(45, 76, 43)}
  ${contact(69, 71, 11, 2.2)}${contact(19, 74, 11, 2.2)}
  ${tree(69, 71, 60, 19, GREENS[1], 0.9)}
  ${tree(19, 74, 45, 16, GREENS[1], 0.4)}
  ${tree(43, 76, 68, 23.5, GREENS[0], 0.1)}
  ${tuft(30, 77)}${tuft(60, 77.5, 0.9)}`)

const pines = piece(80, 84, `
  ${ground(40, 80, 38)}
  ${fir(60, 77, 29, 55, 1)}
  ${fir(18, 78, 26, 46, 1)}
  ${fir(38, 80, 36, 74)}
  ${tuft(26, 81, 0.9)}${tuft(52, 81.5)}`)

const pine = piece(36, 60, `${ground(18, 56, 17)}${fir(18, 56, 30, 52)}${tuft(26, 57, 0.8)}`)

const bush = (list: string, green: Green, light: string) => foliage(bumps(points(list), true), green, bumps(points(light)), 'translate(2.6 -1.6)')

const bushes = piece(80, 40, `
  ${ground(40, 36, 39)}
  ${bush('8,35 9,26 17,19 27,18 34,25 36,35', GREENS[1], '18,22 24,19 30,23 25,27')}
  ${bush('46,35 47,25 54,18 64,18 71,25 73,35', GREENS[1], '56,21 63,19 69,24 62,27')}
  ${bush('21,36 22,25 28,16 38,11 48,15 55,24 57,36', GREENS[0], '37,16 44,14 51,20 48,26 41,24')}
  ${blossom(31, 24, 2.7, '#fff7ea', '#8fa06a')}${blossom(37, 29.5, 2.4, '#f39a8c', '#a85a55', 0.5)}${blossom(47, 28, 2.6, '#fff7ea', '#8fa06a', 0.9)}${blossom(63, 27, 2.4, '#f39a8c', '#a85a55')}${blossom(16, 28, 2.4, '#fff7ea', '#8fa06a', 0.3)}
  ${tuft(12, 36.7)}${tuft(24, 37.5, 0.9)}${tuft(52, 37.6, 0.8)}${tuft(67, 36.8)}`)

const stem = (x: number, y: number, top: Point, leaf = 1) => `${line(`M${x} ${y}Q${x} ${(y + top[1]) / 2} ${top}`, INK.leaf, 1)}${[-1, 1].map((s) => shaded(`M${x} ${y - 0.5}Q${n(x + s * 1.5 * leaf)} ${n(y - 5 * leaf)} ${n(x + s * 5 * leaf)} ${n(y - 5.5 * leaf)}Q${n(x + s * 4.5 * leaf)} ${n(y - 1 * leaf)} ${x} ${y - 0.5}Z`, s > 0 ? '#8cc169' : '#6ba75a', INK.leaf, '', 0.6)).join('')}`
const flower = (x: number, y: number, top: Point, r: number, color: string, ink: string, turn = 0) => stem(x, y, top, r / 4.4) + blossom(top[0], top[1], r, color, ink, turn)

const flowers = piece(50, 34, `
  ${ground(25, 30, 24)}
  ${flower(36, 26, [37, 13], 3.8, '#fff8ee', '#7f8aa6', 0.4)}
  ${tuft(27, 28, 1.3)}
  ${flower(20, 27, [19, 9], 4.4, '#f08e8e', '#a34f5c', 0.2)}
  ${stem(10, 29, [9.5, 19], 0.8)}
  ${shaded('M5.8 13.5L8 15.5L9.6 12L11.4 15.5L13.5 13.5Q14 20 9.6 20.5Q5.3 20 5.8 13.5Z', '#f7a862', '#a8603c', patch('M5 13L8 15.5L9 21H4Z', '#e58a50', 0.7), 0.9)}
  ${flower(29, 30, [30, 19.5], 3.7, '#fff8ee', '#7f8aa6', 1)}
  ${flower(43, 30, [43.5, 22], 3, '#f08e8e', '#a34f5c', 0.7)}
  ${tuft(17, 31)}${tuft(38, 31.5, 0.8)}`)

// ---------------------------------------------------------------- small things

const rock = (d: string, top: string, side: string) => shaded(d, '#b9b2b0', INK.stone, `${patch(side, '#8b8591', 0.75)}${patch(top, '#ddd6cb', 0.95)}${rim(d)}`, LINE)

const rocks = piece(50, 30, `
  ${ground(25, 26, 24)}
  ${rock('M11.5 25L13 16L19 9L25 5.5L32 7L36.5 13L38.5 25Q25 27.5 11.5 25Z', 'M13 16L19 9L25 5.5L32 7L35 12L26 15.5L18 14.5Z', 'M10 26L13 15.5L18 14.5L20 20L17.5 28Z')}
  ${rock('M32 26L33 20.5L38 17L43.5 18.5L46 25.5Q39 27.5 32 26Z', 'M33 20.5L38 17L43.5 18.5L41 21.5L36.5 21.5Z', 'M31 27L33 20.5L36.5 21.5L36 28Z')}
  ${rock('M4.5 25.5L6 21.5L10 19.5L14 21.5L15.5 26Q10 27.5 4.5 25.5Z', 'M6 21.5L10 19.5L14 21.5L9 23Z', 'M3 27L6 21.5L9 23L8.5 28Z')}
  ${joints('M26 15.5L28 19L26.5 22')}
  ${tuft(20, 27.5, 0.9)}${tuft(47, 27, 0.7)}`)

const tent = piece(70, 54, `
  ${ground(36, 50, 34)}
  ${line('M53 10.5L67.5 46', INK.cloth, 0.8)}
  ${line('M24 11L4 46', INK.cloth, 0.8)}
  ${shaded('M24 9Q40 14 53 10L61 46Q50 47 38 50Z', 'url(#canvas)', INK.cloth, `
    ${patch('M24 9L38 50L45 49L28 10Z', '#b98d62', 0.35)}
    ${patch('M40 12L45 11.8L52 47L46.5 48Z', '#7fb0a5', 0.75)}
    ${nib([51.5, 14], [51.5, 30], [57, 45], 1, '#b98d62', 0.6)}${nib([33, 13], [37, 28], [44, 46], 1, '#b98d62', 0.5)}
    ${line('M25 10.5Q40 15.5 53 11.5', '#fff6dc', 1.4, 0.8)}`, LINE)}
  ${shaded('M24 9L38 50Q22 51 9 48Z', '#6b4d49', INK.cloth, patch('M24 9L38 50H27Z', '#4f3a3f', 0.6), LINE)}
  ${shaded('M24 9L9 48L16.5 49Q22 32 24 9Z', '#d9b583', INK.cloth, patch('M24 9L9 48L12 48.5Z', '#a87e59', 0.5), LINE * 0.9)}
  ${shaded('M24 9L38 50L31 50.5Q29 34 24 9Z', '#e7c897', INK.cloth, '', LINE * 0.9)}
  ${line('M22 5.5L26 13M26.5 5.5L22.5 13', INK.wood, 2.4)}${line('M22 5.5L26 13M26.5 5.5L22.5 13', '#b98a66', 1)}
  ${line('M3 48L5 44M68.5 48L66.5 44.5', INK.wood, 1.6)}
  ${tuft(8, 51)}${tuft(44, 51.5, 0.9)}${tuft(62, 50.5, 0.8)}`)

const signpost = piece(34, 50, `
  ${ground(17, 46, 15)}
  ${shaded('M15 46V5.5L17 3.5L19.5 5.5V46Q17 47 15 46Z', 'url(#trunk)', INK.wood, '', LINE * 0.85)}
  ${shaded('M8 8.5L26 7.5L31 12L26.5 16.5L8.5 16Z', 'url(#plank)', INK.wood, `${patch('M8 16.5V13.5Q18 15 29 13L26 17Z', '#8f6248', 0.35)}${line('M12 12.3L24 12', INK.wood, 0.8, 0.5)}${rim('M8 8.5L26 7.5L31 12L26.5 16.5L8.5 16Z')}`, LINE * 0.85)}
  ${shaded('M26 20L9 19.5L4 24L9.5 28L26.5 27.5Z', 'url(#plank)', INK.wood, `${patch('M4 24L7 25Q16 26.5 27 25V28H9Z', '#8f6248', 0.35)}${line('M12 23.7L22 23.9', INK.wood, 0.8, 0.5)}${rim('M26 20L9 19.5L4 24L9.5 28L26.5 27.5Z')}`, LINE * 0.85)}
  ${tuft(12, 47, 0.9)}${tuft(22, 47.5, 1.1)}`)

function mushroom(x: number, y: number, w: number, h: number, dots: string): string {
  const [r, cap] = [w / 2, y - h * 0.42]
  const d = `M${x - r} ${n(cap)}Q${n(x - r)} ${n(y - h)} ${x} ${n(y - h)}T${x + r} ${n(cap)}Q${x} ${n(cap + w * 0.2)} ${x - r} ${n(cap)}Z`
  const s = w * 0.17
  const foot = `M${n(x - s)} ${n(cap)}Q${n(x - s * 0.8)} ${n(y - h * 0.2)} ${n(x - s * 1.4)} ${y}Q${x} ${n(y + 1)} ${n(x + s * 1.4)} ${y}Q${n(x + s * 0.8)} ${n(y - h * 0.2)} ${n(x + s)} ${n(cap)}Z`
  return shaded(foot, '#f6ead2', INK.cloth, patch(`M${x - r} ${n(cap)}H${x + r}V${n(cap + h * 0.14)}H${x - r}ZM${x - r} ${y - h}H${n(x - s * 0.4)}V${y + 1}H${x - r}Z`, '#b99a80', 0.5), LINE * 0.9) +
    shaded(d, '#cd7265', INK.red, `<path d="${d}" transform="translate(${n(w * 0.1)} ${n(-h * 0.07)})" fill="#e59080"/><g fill="#fff3e0">${points(dots).map(([dx, dy], i) => `<ellipse cx="${n(x + dx * r)}" cy="${n(cap - dy * h * 0.58)}" rx="${n(w * (i ? 0.07 : 0.1))}" ry="${n(w * (i ? 0.055 : 0.085))}"/>`).join('')}</g>`, LINE)
}

const mushrooms = piece(40, 34, `
  ${ground(20, 30, 19)}
  ${mushroom(30, 28, 13, 15, '0.1,0.6 -0.5,0.25 0.6,0.2')}
  ${mushroom(17, 30, 18, 24, '0.1,0.62 -0.5,0.4 0.62,0.3 -0.1,0.15')}
  ${mushroom(7.5, 30.5, 9, 10, '0.1,0.5 -0.5,0.2')}
  ${tuft(24, 31)}${tuft(35, 30.5, 0.7)}`)

export const mapProps = { ruinArch, ruinWall, ruinColumns, ruinTower, trees, pines, pine, bushes, rocks, flowers, tent, signpost, mushrooms }
