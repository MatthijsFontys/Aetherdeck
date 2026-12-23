import { beside, follow, run, sparkle, tube, type Bead, type Point } from './jellyfish'
import { light, outline } from './mage'
import { nib, patch, radial, shaded, softFilter, type RigArt } from './rig'

// An ancient oak that has woken up. Light comes from the upper right, shadows fall to the lower left.
const INK = { bark: '#57301f', leaf: '#2d5b33', gold: '#80501a', moss: '#4b6a45', eye: '#7a3a10', bird: '#2b4a86' }
const SHADE = '#6a3348'

/** Colours of a material: rim of light, base, shadow and outline. */
interface Tone { rim: string; base: string; shade: string; ink: string }

const BARK: Tone = { rim: '#ffe5ac', base: 'url(#bark)', shade: '#9a5a38', ink: INK.bark }
const LIMB: Tone = { ...BARK, base: 'url(#limb)' }
const FAR: Tone = { rim: '#f3cf94', base: 'url(#far)', shade: '#8a4f36', ink: INK.bark }
const FRESH: Tone = { rim: '#ffd9a0', base: '#f0c485', shade: '#cf9257', ink: INK.bark }
const MOSS: Tone = { rim: '#f4f8cf', base: 'url(#moss)', shade: '#86a871', ink: INK.moss }

/** Foliage, from the deepest shadow to the brightest leaves. */
interface Leaves { deep: string; mid: string; light: string; glow: string }
const BACK: Leaves = { deep: '#3f7d3f', mid: '#579a43', light: '#74b448', glow: '#93c84e' }
const GREEN: Leaves = { deep: '#589a40', mid: '#86c045', light: '#afd74f', glow: '#dcee76' }
const GOLD: Leaves = { deep: '#c98a2e', mid: '#e6ac3c', light: '#f8cd55', glow: '#ffea98' }

const n = (v: number) => v.toFixed(1)
const blur = (id: string, size: number) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${size}"/></filter>`

const defs = [
  softFilter(9),
  blur('blend', 4),
  blur('haze', 16),
  light('bark', [290, 700, 650, 520], [[0, '#b87443'], [0.45, '#d3935a'], [1, '#eab672']]),
  light('limb', [0, 480, 0, 900], [[0, '#dfa365'], [1, '#c98850']]),
  light('far', [0, 480, 0, 900], [[0, '#cb8c55'], [1, '#bd7c49']]),
  light('moss', [320, 860, 560, 620], [[0, '#a9c886'], [0.6, '#c6dc9b'], [1, '#d3e6a6']]),
  light('socket', [0, 460, 0, 560], [[0, '#3f2024'], [1, '#7c4632']]),
  radial('iris', [[0, '#fffbd0'], [0.4, '#ffe066'], [1, '#ff9d2b']], 'cx="0.45" cy="0.6" r="0.65"'),
  radial('halo', [[0, '#ffd45a', 0.8], [0.5, '#ffb03a', 0.32], [1, '#ffb03a', 0]]),
  radial('nut', [[0, '#ffe59a'], [0.5, '#eeb248'], [1, '#c47c2c']], 'cx="0.68" cy="0.35" r="0.8"'),
  radial('mend', [[0, '#f4ffa0', 0.6], [0.5, '#e0f86a', 0.38], [1, '#c8ee5a', 0]]),
].join('')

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

// ---------------------------------------------------------------- bark

let clips = 0

/**
 * A round piece of wood or moss: light along the upper right edge, shadow at the lower left.
 * `under` is a longer version of the shape, so that an open end gets no rim.
 */
function solid(d: string, tone: Tone, inside = '', [dx, dy]: Point = [18, -16], width = 6, rim = 6, under = d): string {
  const [a, b] = [`oa${clips++}`, `ob${clips++}`]
  return `<clipPath id="${a}"><path d="${d}"/></clipPath><clipPath id="${b}"><path d="${under}" transform="translate(${-rim} ${n(rim * 1.15)})"/></clipPath>
    <path d="${d}" fill="${tone.rim}"/><g clip-path="url(#${a})"><g clip-path="url(#${b})"><path d="${under}" fill="${tone.shade}"/><path d="${under}" fill="${tone.base}" transform="translate(${n(dx)} ${n(dy)})"/></g>${inside}</g>
    ${width ? `<path d="${d}" fill="none" stroke="${tone.ink}" stroke-width="${width}" stroke-linejoin="round"/>` : ''}`
}

/** Groove in the bark: a dark pen stroke with light on the wall that faces the sun. */
const groove = (from: Point, bend: Point, to: Point, w = 5, dark = 0.75) => {
  const move = ([x, y]: Point): Point => [x - w * 0.7, y + w * 0.7]
  return nib(move(from), move(bend), move(to), w * 0.8, '#ffe2ab', 0.6) + nib(from, bend, to, w, INK.bark, dark)
}

/** Groove along a limb, from `t0` to `t1` of its length. `across` runs from -1 to 1. */
function grain(beads: Bead[], t0: number, t1: number, across: number, w = 3.5): string {
  const all = follow(beads)
  const spots = all.slice(Math.round(t0 * (all.length - 1)), Math.round(t1 * (all.length - 1)) + 1)
  const d = `M${run([1, -1].flatMap((side) => {
    const edge = beside(spots, across, (t) => side * w * Math.sin(Math.PI * t))
    return side > 0 ? edge : edge.reverse()
  }))}Z`
  return `<path d="${d}" fill="#ffe2ab" opacity=".55" transform="translate(-3 3)"/><path d="${d}" fill="${INK.bark}" opacity=".7"/>`
}

/** Wrinkle across a limb, like the skin at an elbow. */
function wrinkle(beads: Bead[], t: number, from = 1, to = -0.1, w = 4): string {
  const all = follow(beads)
  const i = Math.round(t * (all.length - 1))
  const at = (k: number, across: number) => beside(all.slice(Math.max(0, i + k - 1), i + k + 2), across)[1]
  return groove(at(0, from), at(3, (from + to) / 2), at(1, to), w)
}

/** A limb whose start is hidden in another part, so it has no outline there. */
function limb(beads: Bead[], tone: Tone, inside = '', width = 6): string {
  const r = Math.max(...beads.map((b) => b[2]))
  const [p, q] = beads
  const before: Bead = [p[0] * 2 - q[0], p[1] * 2 - q[1], p[2]]
  return solid(tube(beads), tone, inside, [r * 0.36, r * -0.34], width, Math.min(6, 1.5 + r * 0.12), tube([before, ...beads]))
}

/** Limbs that grow out of each other: one outline around all of them. Later ones cover earlier ones. */
const fork = (list: [Bead[], string?][], tone: Tone) => `<g fill="none" stroke="${tone.ink}" stroke-width="11" stroke-linejoin="round">${list.map(([b]) => `<path d="${tube(b)}"/>`).join('')}</g>
    ${list.map(([b, inside]) => limb(b, tone, inside, 0)).join('')}`

/** Jagged line that is widest near its start and runs out in a point. */
function jag(points: Point[], width: number): string {
  const side = (sign: number) => points.map(([x, y], i) => {
    const [p, q] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]]
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
    const t = i / (points.length - 1)
    const w = sign * width * Math.min(1, 0.2 + t * 4) * (1 - t) ** 0.7
    return `${n(x - ((q[1] - p[1]) / len) * w)} ${n(y + ((q[0] - p[0]) / len) * w)}`
  })
  return `M${[...side(1), ...side(-1).reverse()].join('L')}Z`
}

// ---------------------------------------------------------------- leaves

function smooth(points: Point[]): Point[] {
  return points.flatMap((p1, i) => {
    const at = (k: number) => points[(i + k + points.length) % points.length]
    const [p0, p2, p3] = [at(-1), at(1), at(2)]
    const mix = (k: 0 | 1, t: number) =>
      0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t)
    return Array.from({ length: 24 }, (_, s): Point => [mix(0, s / 24), mix(1, s / 24)])
  })
}

/** Closed shape through the points (clockwise) with a scalloped, leafy edge. */
function leafy(points: Point[], size: number, seed: number): string {
  const rnd = random(seed)
  const curve = smooth(points)
  let last = curve[0]
  let next = size
  let d = `M${n(last[0])} ${n(last[1])}`
  const bump = (p: Point) => {
    const r = n(Math.hypot(p[0] - last[0], p[1] - last[1]) * rnd(0.52, 0.62))
    d += `A${r} ${r} 0 0 1 ${n(p[0])} ${n(p[1])}`
    last = p
    next = rnd(size, size * 1.8)
  }
  for (const p of curve) if (Math.hypot(p[0] - last[0], p[1] - last[1]) >= next) bump(p)
  bump(curve[0])
  return `${d}Z`
}

const read = (points: string) => points.trim().split(/\s+/).map((p) => p.split(',').map(Number) as Point)

type Oval = [x: number, y: number, rx: number, ry: number, c?: Leaves]

/** Loose leaf inside the foliage. */
const fleck = (x: number, y: number, s: number, a: number) => {
  const at = (along: number, side: number) => `${n(x + Math.cos(a) * along * s - Math.sin(a) * side * s)} ${n(y + Math.sin(a) * along * s + Math.cos(a) * side * s)}`
  return `M${at(0, 0)}C${at(0.25, -0.38)} ${at(0.75, -0.28)} ${at(1, 0)}C${at(0.75, 0.28)} ${at(0.25, 0.38)} ${at(0, 0)}Z`
}

/** Clump of leaves: dark underneath, light on top, with a few loose leaves. */
function clump([x, y, rx, ry]: Oval, c: Leaves, seed: number): string {
  const rnd = random(seed)
  const size = 36
  const blob = (dx: number, dy: number, k: number, s: number) =>
    leafy(Array.from({ length: 9 }, (_, i): Point => {
      const a = (i / 9) * Math.PI * 2
      const r = rnd(0.88, 1.12) * k
      return [x + rx * (dx + Math.cos(a) * r), y + ry * (dy + Math.sin(a) * r)]
    }), size * s, seed + k * 10)
  const loose = (count: number, y0: number, y1: number) =>
    Array.from({ length: count }, () => {
      const a = rnd(-0.75, 0.8)
      return fleck(x + a * rx, y + rnd(y0, y1) * ry * Math.sqrt(1 - a * a * 0.8), size * rnd(0.6, 0.85), rnd(0.5, 2.4))
    }).join('')
  return `<path d="${blob(-0.05, 0.16, 1, 1)}" fill="${c.deep}" opacity=".85"/><path d="${blob(0, 0, 0.95, 1)}" fill="${c.mid}"/>
    <path d="${blob(0.1, -0.2, 0.72, 0.85)}" fill="${c.light}"/><path d="${blob(0.2, -0.4, 0.4, 0.7)}" fill="${c.glow}" opacity=".8"/>
    <path d="${loose(5, 0.4, 0.8)}" fill="${c.deep}"/><path d="${loose(4, 0.05, 0.4)}" fill="${c.light}"/><path d="${loose(3, -0.45, -0.1)}" fill="${c.glow}"/>`
}

function foliage(points: string, clumps: Oval[], c: Leaves, seed: number, ink = INK.leaf): string {
  const edge = leafy(read(points), 36, seed)
  return shaded(edge, c.deep, ink, `<path d="${edge}" fill="${c.glow}"/><path d="${edge}" fill="${c.mid}" transform="translate(-8 9)"/>
    ${clumps.map((oval, i) => clump(oval, oval[4] ?? c, seed * 31 + i * 7)).join('')}`, 6)
}

const OAK = 'M0 0C8 -5 12 -13 22 -13C29 -13 27 -6 33 -7C38 -23 48 -26 55 -20C60 -15 56 -8 61 -8C67 -19 77 -19 82 -13C86 -8 92 -6 100 0C92 6 86 8 82 13C77 19 67 19 61 8C56 8 60 15 55 20C48 26 38 23 33 7C27 6 29 13 22 13C12 13 8 5 0 0Z'

/** One big oak leaf with its stem at x, y. */
const leaf = (x: number, y: number, length: number, angle: number, c: Leaves = GREEN) => {
  const k = length / 100
  const ink = c === GOLD ? INK.gold : INK.leaf
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${k})"><path d="${OAK}" fill="${c.light}" stroke="${ink}" stroke-width="${n(5 / k)}" stroke-linejoin="round"/>
    <path d="M0 0L100 0C92 6 86 8 82 13C77 19 67 19 61 8C56 8 60 15 55 20C48 26 38 23 33 7C27 6 29 13 22 13C12 13 8 5 0 0Z" fill="${Math.abs(angle) > 90 ? c.glow : c.mid}"/>
    <path d="M-12 0L84 0M40 0L50 -11M40 0L50 11M66 0L74 -8M66 0L74 8" stroke="${ink}" stroke-width="${n(2.6 / k)}" stroke-linecap="round" fill="none" opacity=".75"/></g>`
}

const acorn = (x: number, y: number, s: number, angle: number) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">
    <path d="M0 -22Q-2 -32 -7 -38" stroke="${INK.bark}" stroke-width="6" stroke-linecap="round" fill="none"/>
    ${shaded('M-17 -4C-18 14 -9 26 0 34C9 26 18 14 17 -4Z', 'url(#nut)', INK.bark, `${patch('M-20 -6H20V2Q0 8 -20 2Z', '#8a4a20', 0.45)}${nib([9, 4], [10, 14], [4, 22], 2.4, '#fff', 0.8)}`, 5 / s)}
    ${shaded('M-23 -2C-25 -18 -12 -25 0 -25C12 -25 25 -18 23 -2Q0 6 -23 -2Z', '#a56a3a', INK.bark, `${patch('M-24 -30L-6 -30Q-12 -12 -4 6H-26Z', SHADE, 0.35)}<path d="M-14 -20L4 2M0 -24L18 0M14 -20L-4 2M0 -24L-18 0" stroke="${INK.bark}" stroke-width="2" opacity=".45"/>${nib([6, -21], [17, -18], [19, -8], 2, '#ffe2ab', 0.8)}`, 5 / s)}</g>`

// ---------------------------------------------------------------- pieces

const TRUNK = outline(`346,322! 328,370 304,408 284,440 276,484 290,536 312,584 320,640 314,710 298,772 266,824 214,866 156,898!
  200,916 250,908 290,882! 288,908 266,934! 316,940 352,922 374,890! 388,920 416,944 450,948! 454,926 468,906 486,892! 510,922 550,942 592,940! 582,916 580,896!
  624,916 672,922 720,912! 676,872 648,826 634,770 626,706 630,640 646,590 668,540 676,490 662,446 636,408 614,360 602,322!`)

const ARM_L: Bead[] = [[380, 470, 62], [310, 466, 62], [236, 512, 47], [206, 596, 56], [150, 614, 38], [118, 596, 36], [100, 590, 34]]
const ARM_R: Bead[] = [[580, 470, 62], [660, 470, 62], [744, 496, 47], [794, 552, 56], [786, 612, 38], [764, 646, 36], [756, 660, 34]]
/** Broken twigs on the elbows. */
const STUB_L: Bead[] = [[244, 530, 24], [206, 482, 17], [192, 448, 14]]
const STUB_R: Bead[] = [[780, 536, 24], [826, 506, 17], [844, 478, 14]]
const ROOT_L: Bead[] = [[400, 830, 58], [310, 818, 54], [226, 800, 46], [146, 812, 36], [96, 862, 25], [72, 912, 14], [64, 950, 3]]
const ROOT_R: Bead[] = [[540, 836, 58], [630, 834, 50], [712, 846, 40], [774, 884, 25], [806, 916, 13], [822, 942, 3]]

const CRACKS: Point[][] = [
  [[612, 520], [598, 546], [610, 566], [594, 592], [602, 612]],
  [[608, 566], [626, 574], [630, 594]],
  [[566, 902], [576, 868], [562, 840], [578, 806], [570, 776]],
  [[574, 822], [600, 806], [606, 782]],
  [[310, 890], [322, 858], [312, 836], [328, 806]],
  [[470, 440], [462, 414], [474, 396], [466, 366]],
]

/** Finer cracks that only show when they glow. */
const HEAL_CRACKS: Point[][] = [
  [[640, 560], [652, 520], [640, 496], [654, 460]],
  [[520, 640], [500, 612], [512, 594], [496, 570]],
  [[250, 900], [282, 880], [290, 852], [308, 840]],
  [[660, 900], [640, 870], [648, 840], [630, 812]],
]

/** Locks of the beard, from the sides to the middle. */
const LOCKS: Bead[][] = [
  [[312, 668, 14], [324, 700, 22], [312, 752, 20], [286, 784, 12], [272, 818, 3]],
  [[606, 660, 12], [604, 700, 20], [610, 744, 17], [596, 776, 9], [612, 806, 3]],
  [[350, 712, 24], [354, 760, 29], [334, 812, 22], [312, 840, 13], [306, 872, 3]],
  [[556, 706, 22], [564, 750, 26], [570, 796, 19], [546, 830, 11], [556, 862, 3]],
  [[398, 736, 24], [406, 794, 32], [388, 846, 23], [356, 876, 13], [348, 908, 3]],
  [[508, 730, 24], [514, 778, 30], [518, 832, 22], [488, 866, 13], [494, 902, 3]],
  [[452, 740, 26], [462, 800, 35], [450, 860, 25], [416, 892, 13], [410, 922, 3]],
]
const BEARD_TOP = outline('302,616! 322,672 368,708 446,726 514,714 566,680 614,608! 630,656 614,706 604,742! 588,732 578,736 566,778! 546,742 528,740 508,800! 488,752 472,748 446,810! 430,756 412,752 386,792! 372,750 354,746 334,776! 328,736 308,712 298,668')

const NEAR_BROW = outline('430,512! 428,482 456,456 504,440 552,430 592,410 620,420! 622,448 598,472 552,482 506,496 466,516!')
const FAR_BROW = outline('426,514! 424,486 398,464 358,450 320,434 290,426 272,442 282,468 312,480 350,494 392,518!')
// The nose is a branch that broke off long ago.
const NOSE = outline('404,480! 400,518 392,544 374,560 348,557 328,568! 314,582 290,590 268,602! 280,648! 308,634 334,634 360,656! 408,662 446,634 464,588 458,530 452,480!')
const BREAK = outline('276,596! 262,596 252,606! 257,616 243,621! 254,630 250,641! 262,643 270,655! 287,647 291,618 285,602!')

const eyes = (near: string, far: string, inside: [string, string]) => `
  <ellipse cx="352" cy="520" rx="56" ry="42" fill="url(#halo)"/><ellipse cx="500" cy="518" rx="76" ry="48" fill="url(#halo)"/>
  ${shaded(far, 'url(#iris)', INK.eye, inside[0], 5)}${shaded(near, 'url(#iris)', INK.eye, inside[1], 5)}`
const pupil = (x: number, y: number, r: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="${r * 0.8}" ry="${r}" fill="${INK.eye}"/><circle cx="${x + r * 0.5}" cy="${y - r * 0.5}" r="${r * 0.36}" fill="#fffef0"/>`

const glowCracks = (lines: Point[][], width: number) => {
  const layer = (k: number, attrs: string) => lines.map((line) => `<path d="${jag(line, width * k)}" ${attrs}/>`).join('')
  return layer(4.5, 'fill="#d8f560" opacity=".6" filter="url(#blend)"') + layer(1.9, 'fill="#7a9a26"') + layer(1.3, 'fill="#e4f76a"') + layer(0.6, 'fill="#fffff0"')
}

const HAND_L = {
  palm: [[156, 616, 36], [122, 600, 38], [92, 590, 41], [70, 590, 30]] as Bead[],
  fingers: [
    [[126, 612, 18], [138, 656, 16], [130, 694, 11], [110, 728, 3]],
    [[92, 574, 18], [44, 552, 17], [6, 574, 13], [-12, 630, 3]],
    [[78, 594, 18], [30, 608, 17], [14, 654, 12], [22, 708, 3]],
    [[98, 606, 18], [72, 650, 17], [66, 696, 12], [82, 746, 3]],
  ] as Bead[][],
  cuff: [[[144, 572, 11], [138, 616, 15], [134, 650, 11], [122, 684, 3]], [[190, 572, 10], [190, 604, 14], [186, 630, 10], [190, 658, 3]], [[168, 572, 13], [166, 616, 17], [160, 652, 12], [150, 688, 3]]] as Bead[][],
  tuft: outline('130,590! 134,564 150,552 172,548 192,554 206,576! 200,596 192,614! 186,598 180,600 170,628! 164,606 156,602 144,620! 142,602 138,596'),
}
const HAND_R = {
  palm: [[782, 598, 36], [768, 632, 38], [750, 664, 42], [742, 682, 32]] as Bead[],
  fingers: [
    [[772, 658, 17], [804, 690, 15], [812, 730, 10], [800, 768, 3]],
    [[718, 662, 18], [672, 680, 17], [650, 722, 12], [660, 770, 3]],
    [[728, 684, 18], [702, 726, 17], [696, 772, 12], [712, 818, 3]],
    [[752, 684, 18], [748, 732, 16], [756, 774, 11], [778, 810, 3]],
  ] as Bead[][],
  cuff: [[[746, 606, 12], [738, 630, 13], [722, 656, 3]], [[822, 612, 10], [822, 636, 11], [832, 662, 3]], [[770, 608, 15], [764, 642, 16], [750, 680, 3]], [[800, 612, 14], [800, 646, 15], [796, 688, 3]]] as Bead[][],
  tuft: outline('728,606! 730,588 748,580 776,586 806,590 830,594 840,614! 830,626 822,640! 814,624 806,624 798,650! 788,626 778,622 766,644! 758,624 750,620 738,630! 736,616'),
}
const hand = ({ palm, fingers, cuff, tuft }: typeof HAND_L, tone: Tone) =>
  fork([...fingers.map((f): [Bead[], string] => [f, wrinkle(f, 0.4, 0.9, -0.2, 2.8) + wrinkle(f, 0.64, 0.9, -0.2, 2.4)]), [palm, grain(palm, 0.35, 0.85, 0.25, 3) + grain(palm, 0.45, 0.9, -0.3, 2.6)]], tone)
  + moss(cuff, tuft)

/** Splintered end of a twig that points in direction `angle`. */
const splinter = (x: number, y: number, r: number, angle: number) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${r / 16})">
    ${solid('M-8 -17Q0 -20 4 -16L14 -12 6 -7 18 -1 7 4 14 11 3 17Q-4 20 -8 17Q-14 0 -8 -17Z', FRESH, '', [4, -4], 5, 3)}</g>`

/** Fine line along a lock of moss. */
function strand(beads: Bead[], t0: number, t1: number, across: number): string {
  const all = follow(beads)
  const spots = all.slice(Math.round(t0 * (all.length - 1)), Math.round(t1 * (all.length - 1)) + 1)
  const edge = (side: number) => beside(spots, across, (t) => side * 2.6 * Math.sin(Math.PI * t))
  return `<path d="M${run([...edge(1), ...edge(-1).reverse()])}Z" fill="${INK.moss}" opacity=".5"/>`
}

/** Hanging moss: locks that all come out from under one tuft. */
const moss = (locks: Bead[][], top: string, inside = '') => `
  <g fill="none" stroke="${INK.moss}" stroke-width="11" stroke-linejoin="round">${locks.map((l) => `<path d="${tube(l)}"/>`).join('')}<path d="${top}"/></g>
  ${locks.map((l) => `<path d="${tube(l)}" fill="none" stroke="${INK.moss}" stroke-width="5" opacity=".7"/>${limb(l, MOSS, `${strand(l, 0.2, 0.9, 0.1)}${strand(l, 0.35, 0.85, 0.5)}${strand(l, 0.3, 0.8, -0.4)}`, 0)}`).join('')}
  ${solid(top, { ...MOSS, shade: '#a9c98a', rim: '#e4efba' }, inside, [6, -10], 0, 4)}`

const straw = (from: Point, bend: Point, to: Point) => nib(from, bend, to, 9, INK.bark) + nib(from, bend, to, 5, '#dcb06c')
/** A bluebird that does not mind who it lives on. */
const BIRD = `
  ${shaded(outline('546,98! 574,78 600,70! 602,82 590,100 556,122!'), '#4f8fd8', INK.bird, nib([552, 108], [578, 92], [596, 78], 2.5, INK.bird, 0.5), 5)}
  ${shaded(outline('468,84 474,62 494,50 516,56 528,76 548,92 562,112 552,140 520,152 488,146 470,122 472,102'), '#74b9f2', INK.bird, `
    ${patch(outline('462,92! 482,92 494,106 504,128 520,156! 470,156 450,120'), '#ffc27a', 1)}${patch(outline('456,120! 476,130 500,146 520,160! 460,160'), '#e08a4a', 0.5)}
    ${nib([500, 54], [520, 62], [528, 78], 3, '#e4f5ff', 0.9)}`, 5)}
  ${shaded(outline('512,92! 536,90 556,106 566,132! 540,134 518,122'), '#4f8fd8', INK.bird, nib([524, 104], [540, 114], [552, 126], 2.5, INK.bird, 0.6), 4)}
  <path d="M471 80L448 88L472 95Z" fill="#ffb53f" stroke="${INK.gold}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="488" cy="78" rx="5.5" ry="7" fill="${INK.bird}"/><circle cx="490" cy="75" r="2.2" fill="#fff"/>
  ${straw([440, 140], [452, 150], [500, 162])}${straw([606, 134], [580, 150], [540, 164])}
  ${shaded(outline('446,142! 480,150 530,152 586,140! 588,170 560,196 510,204 464,192 446,166'), '#c08a4e', INK.bark, `${patch('M440 150C470 190 520 196 600 180V210H440Z', SHADE, 0.35)}
    ${[[[446, 156], [510, 172], [590, 148]], [[450, 172], [500, 190], [580, 166]], [[470, 150], [500, 170], [560, 196]], [[570, 144], [540, 170], [480, 194]], [[452, 146], [510, 160], [560, 150]]].map(([a, b, c]) => nib(a as Point, b as Point, c as Point, 3.5, '#f2d08c', 0.9) + nib([a[0], a[1] + 6], [b[0], b[1] + 6], [c[0], c[1] + 6], 2.5, INK.bark, 0.55)).join('')}`, 5)}
  ${straw([452, 160], [470, 176], [470, 200])}${straw([596, 156], [566, 166], [530, 158])}`

/** Bough that sticks out of the crown. */
const BOUGH: Tone = { ...LIMB, base: '#bd7c49' }
const bough = (stem: Bead[], ...twigs: Bead[][]) => fork([...twigs.map((t): [Bead[]] => [t]), [stem]], BOUGH)

export const oakArt: RigArt = {
  textureScale: 0.55,
  origin: [450, 930],
  defs,
  parts: [
    {
      name: 'rootR', box: [470, 760, 380, 200], pivot: [600, 850],
      svg: fork([
        [[[640, 850, 30], [686, 876, 24], [708, 914, 14], [712, 944, 3]]],
        [ROOT_R, `${grain(ROOT_R, 0.3, 0.8, 0.1)}${grain(ROOT_R, 0.45, 0.9, -0.4, 2.6)}${wrinkle(ROOT_R, 0.62)}`],
      ], FAR),
    },
    {
      name: 'rootL', box: [40, 730, 440, 240], pivot: [340, 830],
      svg: fork([
        [[[250, 820, 32], [206, 856, 26], [178, 900, 16], [168, 944, 3]]],
        [ROOT_L, `${grain(ROOT_L, 0.25, 0.7, 0.1)}${grain(ROOT_L, 0.4, 0.88, -0.35, 2.8)}${wrinkle(ROOT_L, 0.56)}${wrinkle(ROOT_L, 0.66, 1, 0.1, 3)}`],
      ], LIMB),
    },
    {
      name: 'body', box: [260, 270, 420, 560], pivot: [450, 920],
      svg: shaded('M340 290H610L640 480 600 780H330L290 480Z', '#8a4f36', INK.bark),
    },
    {
      name: 'crownBack', parent: 'body', box: [70, -20, 800, 460], pivot: [460, 400],
      svg: `
        ${leaf(186, 62, 62, 210)}${leaf(196, 58, 58, 262, GOLD)}${leaf(746, 62, 60, -36)}${leaf(728, 56, 56, -100, GOLD)}
        ${bough([[270, 220, 24], [226, 130, 18], [194, 90, 12], [180, 44, 3]], [[214, 120, 13], [180, 116, 9], [140, 96, 3]])}
        ${bough([[650, 220, 24], [700, 130, 18], [730, 90, 12], [738, 44, 3]], [[708, 122, 13], [750, 112, 9], [794, 90, 3]])}
        ${leaf(150, 100, 58, 172)}${leaf(786, 94, 58, 4)}
        ${foliage('150,330 116,260 150,176 230,110 320,54 440,24 560,38 660,80 760,150 800,240 780,320 690,390 480,410 260,390', [[250, 190, 90, 70], [420, 100, 120, 70], [600, 130, 110, 70], [720, 230, 80, 70]], BACK, 3)}`,
    },
    {
      name: 'armR', parent: 'body', box: [550, 390, 330, 350], pivot: [630, 480],
      svg: `${fork([[STUB_R], [ARM_R, `${grain(ARM_R, 0.25, 0.6, 0.15)}${grain(ARM_R, 0.42, 0.8, -0.35)}${grain(ARM_R, 0.62, 0.9, 0.3, 3)}${wrinkle(ARM_R, 0.62, 1, 0)}${wrinkle(ARM_R, 0.69, 1, 0.2, 3)}`]], FAR)}
        ${leaf(838, 484, 58, -120)}${splinter(845, 476, 15, -58)}`,
    },
    { name: 'handR', parent: 'armR', box: [630, 550, 220, 290], pivot: [780, 610], svg: hand(HAND_R, FAR) },
    {
      name: 'crownL', parent: 'body', box: [60, 90, 440, 390], pivot: [300, 340],
      svg: `${leaf(140, 330, 74, 135)}${leaf(130, 220, 66, 200)}
        ${foliage('140,336 108,262 146,186 230,140 330,130 420,166 474,240 470,310 420,350 360,386 296,366 230,396 170,380', [[190, 270, 80, 70], [320, 210, 110, 70], [280, 330, 80, 50]], GREEN, 8)}
        ${leaf(226, 330, 62, 158, GOLD)}${leaf(236, 326, 62, 24)}${acorn(232, 350, 1, 8)}`,
    },
    { name: 'bird', parent: 'body', box: [370, 4, 220, 190], pivot: [470, 170], svg: `<g transform="translate(-34 -32)">${BIRD}</g>` },
    {
      name: 'armL', parent: 'body', box: [50, 390, 380, 330], pivot: [330, 478],
      svg: `${fork([[STUB_L], [ARM_L, `${grain(ARM_L, 0.25, 0.6, 0.1)}${grain(ARM_L, 0.4, 0.8, -0.4)}${wrinkle(ARM_L, 0.58, 1, 0)}${wrinkle(ARM_L, 0.66, 1, 0.2, 3)}`]], LIMB)}
        ${splinter(191, 446, 15, -110)}`,
    },
    { name: 'handL', parent: 'armL', box: [-40, 510, 270, 260], pivot: [160, 612], svg: hand(HAND_L, LIMB) },
    {
      name: 'trunk', parent: 'body', box: [140, 280, 600, 680], pivot: [450, 920],
      svg: `${solid(TRUNK, BARK, `
        ${patch(leafy(read('250,260 700,260 690,400 620,436 520,420 440,410 350,428 270,440'), 36, 4), SHADE, 0.45)}
        ${groove([312, 700], [306, 800], [206, 886], 6)}${groove([340, 760], [340, 850], [280, 922], 5)}
        ${groove([654, 540], [620, 610], [618, 700], 5)}${groove([612, 720], [620, 850], [700, 900], 6)}${groove([590, 770], [572, 860], [588, 920], 5)}${groove([540, 850], [530, 890], [540, 924], 4)}
        ${groove([646, 460], [650, 510], [624, 566], 4)}${groove([400, 870], [404, 900], [430, 930], 4)}
        ${CRACKS.map((c) => `<path d="${jag(c, 4)}" fill="#ffe2ab" opacity=".6" transform="translate(-3 3)"/><path d="${jag(c, 4)}" fill="${INK.bark}" opacity=".8"/>`).join('')}
        ${patch(outline('296,470! 320,462 390,488 420,500! 400,546 372,562 332,560 304,534'), 'url(#socket)', 1)}${patch(outline('440,500! 500,470 580,452 618,462 622,500 596,544 546,568 492,568 456,550'), 'url(#socket)', 1)}
        ${groove([478, 584], [540, 596], [594, 562], 4.5)}${groove([462, 612], [530, 620], [572, 674], 4.5)}
        <path d="${NOSE}" fill="${SHADE}" opacity=".4" transform="translate(-6 22)"/>
        <path d="${BEARD_TOP}" fill="${SHADE}" opacity=".4" transform="translate(-10 12)"/><g fill="${SHADE}" opacity=".4" transform="translate(-10 12)">${LOCKS.map((l) => `<path d="${tube(l)}"/>`).join('')}</g>`, [34, -14])}`,
    },
    {
      name: 'mouth', parent: 'trunk', box: [330, 640, 260, 90], pivot: [450, 684],
      svg: shaded(outline('352,702! 376,678 420,668 470,666 530,674 570,694! 536,694 512,698! 504,690 494,682 484,700! 450,702 424,704! 416,694 408,688 398,702! 376,698'), '#4a2024', INK.bark, '', 5),
    },
    {
      name: 'mouthHurt', parent: 'trunk', hidden: true, box: [330, 630, 260, 100], pivot: [450, 684],
      svg: shaded(outline('352,700! 374,668 420,652 476,652 536,664 566,696! 530,716 440,724 386,720'), '#4a2024', INK.bark, `${patch(outline('400,730! 420,704 470,698 520,730!'), '#9a4a44', 1)}`, 5),
    },
    {
      name: 'beard', parent: 'trunk', box: [250, 590, 400, 350], pivot: [450, 690],
      svg: moss(LOCKS, BEARD_TOP, [[[330, 678], [344, 716], [334, 754]], [[376, 710], [396, 742], [388, 770]], [[436, 726], [456, 756], [448, 788]], [[500, 720], [514, 750], [508, 780]], [[556, 690], [572, 720], [566, 754]], [[606, 640], [612, 680], [602, 718]]]
        .map(([a, b, c]) => nib(a as Point, b as Point, c as Point, 3.5, INK.moss, 0.5)).join('')),
    },
    { name: 'eyes', parent: 'trunk', box: [280, 460, 310, 110], pivot: [425, 520], svg: eyes('M458 522L556 488Q564 526 536 542Q488 552 458 522Z', 'M314 494L390 522Q378 548 354 547Q322 538 314 494Z', [pupil(344, 526, 11), pupil(494, 524, 14)]) },
    { name: 'eyesHurt', parent: 'trunk', hidden: true, box: [280, 460, 310, 110], pivot: [425, 520], svg: eyes('M456 520L506 518L554 498L530 522L552 542L502 535Z', 'M316 498L350 518L386 522L352 537L318 546L340 524Z', ['', '']) },
    {
      name: 'brows', parent: 'trunk', box: [190, 390, 450, 290], pivot: [430, 500],
      svg: `${solid(NOSE, BARK, `${groove([424, 510], [424, 566], [376, 588], 4)}${groove([382, 574], [352, 570], [338, 588], 4)}${groove([448, 560], [442, 624], [392, 634], 4)}${groove([366, 610], [336, 604], [304, 622], 3.5)}`, [12, -14])}
        ${solid(BREAK, FRESH, `<ellipse cx="271" cy="626" rx="6.5" ry="12.5" fill="none" stroke="${INK.bark}" stroke-width="3" opacity=".5" transform="rotate(-10 271 626)"/>`, [4, -4], 5, 4)}
        ${solid(FAR_BROW, BARK, `${groove([288, 446], [350, 472], [404, 500], 4)}${groove([310, 440], [350, 454], [390, 474], 3)}`, [8, -10])}${solid(NEAR_BROW, BARK, `${groove([612, 440], [550, 456], [456, 494], 4)}${groove([580, 426], [520, 444], [474, 464], 3)}`, [8, -10])}`,
    },
    {
      name: 'crownFront', parent: 'body', box: [290, 190, 260, 260], pivot: [410, 270],
      svg: `${foliage('330,330 322,280 350,240 400,216 460,226 506,270 500,340 460,384 420,398 370,376', [[414, 290, 76, 62]], GOLD, 5, INK.gold)}
        ${leaf(398, 352, 72, 62)}`,
    },
    {
      name: 'crownR', parent: 'body', box: [400, 60, 480, 430], pivot: [620, 340],
      svg: `${leaf(790, 330, 76, 50)}${leaf(780, 180, 70, -30, GOLD)}${acorn(656, 436, 1, 4)}${acorn(694, 432, 0.9, -12)}
        ${foliage('446,290 440,206 500,146 610,92 720,120 790,190 822,280 796,356 730,398 664,380 604,410 546,370 490,350', [[540, 220, 90, 60], [690, 190, 100, 76], [750, 310, 70, 60, GOLD], [620, 330, 100, 56]], GREEN, 12)}`,
    },
    {
      name: 'heal', parent: 'body', hidden: true, box: [20, 0, 880, 950], pivot: [450, 920],
      svg: `${[[220, 260, 170], [420, 250, 170], [660, 250, 200]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#mend)"/>`).join('')}
        ${glowCracks([...CRACKS, ...HEAL_CRACKS], 5)}
        ${[[160, 260, 40, 0.9], [210, 330, 44, 2.1], [250, 200, 40, 0.5], [330, 170, 44, 1.8], [310, 300, 40, 0.8], [400, 290, 42, 2], [540, 180, 42, 1], [610, 280, 46, 2.2], [660, 160, 44, 0.6], [730, 220, 42, 1.9], [560, 330, 40, 0.7], [770, 310, 44, 1.2], [690, 350, 40, 2.4]].map(([x, y, s, a]) => `<path d="${fleck(x, y, s, a)}" fill="#fbffd0" stroke="#d8f560" stroke-width="4"/>`).join('')}
        ${sparkle(300, 240, 30, '#fffff0')}${sparkle(710, 270, 34, '#fffff0')}${sparkle(130, 180, 22, '#fffff0')}${sparkle(600, 120, 24, '#fffff0')}${sparkle(240, 700, 20, '#fffff0')}${sparkle(690, 600, 24, '#fffff0')}`,
    },
  ],
}
