import { beside, blur, dot, flat, follow, glow, run, sheen, sparkle, tube, type Bead, type Point } from './jellyfish'
import { gradient, nib, patch, radial, shaded, softFilter, type Part, type RigArt } from './rig'

// The queen of the Cloud Jellies. She is lit from the upper left like they are, so they can share
// a stage. She faces left: her face, the middle gem and the constellation are turned that way.
const INK = { bell: '#3a3180', gown: '#4a3a92', pink: '#7a3f97', blue: '#2f5a9c', violet: '#4a3c98', lilac: '#54409c', gold: '#7a4413', eye: '#1b2a6e', bulb: '#8b4b9a' }

type Stops = [number, string][]
/** From the lit upper left to the shaded lower right. */
const lit = (id: string, stops: Stops) => gradient(id, stops, 'd')

const defs = [
  softFilter(9),
  blur('blend', 2.5, 20),
  blur('cloudy', 24, 150),
  blur('dusk', 16),
  blur('gleam', 9, 150),
  blur('shine', 2.5, 100),
  // sky
  gradient('rim', [[0, '#9fdcf6'], [0.28, '#e2b0f0'], [0.55, '#a9d6f8'], [0.8, '#b3a8f2'], [1, '#f4a8e2']], 'h'),
  flat('night', 200, 640, [[0, '#5b3fae'], [0.3, '#332c8c'], [0.6, '#221f68'], [0.85, '#3a3fa4'], [1, '#6a7ad8']]),
  flat('glass', 180, 560, [[0, '#ffffff'], [0.5, '#f8faff'], [0.75, '#eef4ff', 0.7], [1, '#f4e2ff', 0]]),
  // gown
  flat('collar', 580, 700, [[0, '#7a72cc'], [0.5, '#b9a8ec'], [1, '#f4e4fc']]),
  flat('collar2', 620, 730, [[0, '#6a55b8'], [0.5, '#b07fdc'], [1, '#f6bcec']]),
  flat('robe', 620, 980, [[0, '#33298c'], [0.35, '#5a3cb4'], [0.7, '#9860dc'], [1, '#eba2ec']]),
  flat('frill', 880, 1030, [[0, '#5c74cc'], [0.6, '#8fd4f0'], [1, '#d8f8fa']]),
  flat('lining', 640, 1000, [[0, '#1f1a5c'], [1, '#463a9c']]),
  // tentacles
  flat('pink', 760, 1290, [[0, '#8a7cd8'], [0.35, '#d896e6'], [1, '#ff9cda']]),
  flat('pinkShade', 760, 1290, [[0, '#5f56b4'], [0.35, '#a765c8'], [1, '#cc62b8']]),
  flat('blue', 760, 1310, [[0, '#6a86dc'], [0.4, '#7cd6f2'], [1, '#a4ecf0']]),
  flat('blueShade', 760, 1310, [[0, '#4858b4'], [0.4, '#4a98d4'], [1, '#55b2cc']]),
  flat('violet', 760, 1310, [[0, '#6f5cc4'], [0.5, '#a884ea'], [1, '#cda8f8']]),
  flat('violetShade', 760, 1310, [[0, '#4a3e9c'], [0.5, '#7355c4'], [1, '#8f68d0']]),
  flat('lilac', 540, 760, [[0, '#ffb8ea'], [0.4, '#d2a6f4'], [1, '#a58cec']]),
  flat('lilacShade', 540, 760, [[0, '#d078cc'], [0.4, '#946cd2'], [1, '#6a55c0']]),
  flat('under', 900, 1060, [[0, '#33308c', 0.6], [1, '#33308c', 0]]),
  flat('deep', 670, 860, [[0, '#2c2278', 0.75], [1, '#2c2278', 0]]),
  // gold and gems
  lit('gold', [[0, '#fff6c0'], [0.35, '#ffd766'], [0.7, '#eda63c'], [1, '#c0752a']]),
  gradient('band', [[0, '#ffe58c'], [0.3, '#fff6c8'], [0.6, '#f5b94c'], [1, '#c87a2a']], 'h'),
  lit('gem', [[0, '#d8fbff'], [0.5, '#62d2f8'], [1, '#2a7cd0']]),
  lit('ruby', [[0, '#ffe2f8'], [0.5, '#ff86d6'], [1, '#b842b4']]),
  gradient('crystalA', [[0, '#e8ffff'], [0.5, '#8ce8fa'], [1, '#5a9cec']]),
  gradient('crystalB', [[0, '#fbeaff'], [0.5, '#cf9cf8'], [1, '#8a64dc']]),
  gradient('crystalC', [[0, '#fff0fb'], [0.5, '#ffa4e0'], [1, '#b866d4']]),
  // antennae melt into the bell at the bottom
  ...[['stalk', '#c4ecfd'], ['stalkShade', '#8fb0ea'], ['stalkInk', INK.blue]].map(([id, color]) => flat(id, 232, 286, [[0, color], [1, color, 0]])),
  radial('bulb', [[0, '#fffce4'], [0.35, '#ffe6e4'], [0.7, '#fbb4e6'], [1, '#e08ade']], 'cx="0.42" cy="0.4" r="0.62"'),
  radial('halo', [[0, '#ffc4ee', 0.95], [0.5, '#ff9fe2', 0.5], [0.75, '#ff9fe2', 0.14], [1, '#ff9fe2', 0]]),
  radial('node', [[0, '#fff0c8', 0.95], [0.4, '#ffcf7a', 0.55], [0.7, '#ffcf7a', 0.15], [1, '#ffcf7a', 0]]),
  radial('gilt', [[0, '#ffe9a0', 0.8], [0.4, '#ffc85a', 0.32], [0.7, '#ffc85a', 0.08], [1, '#ffc85a', 0]]),
  radial('eye', [[0, '#ffffff'], [0.5, '#e6ffff'], [0.8, '#a2f0ff'], [1, '#52c8f6']]),
  radial('iris', [[0, '#a8fbff'], [0.5, '#4cc4f8'], [0.85, '#2f7be0'], [1, '#2a4cb8']], 'cx=".5" cy=".75" r=".75"'),
].join('')

const n1 = (v: number) => v.toFixed(1)

// ---------------------------------------------------------------- tentacles

type Tint = 'pink' | 'blue' | 'violet' | 'lilac'

/** Box around the beads, with room for lace and outline. */
function around(beads: Bead[], room: number): Part['box'] {
  const xs = beads.flatMap(([x, , r]) => [x - r, x + r])
  const ys = beads.flatMap(([, y, r]) => [y - r, y + r])
  const [x, y] = [Math.min(...xs) - room, Math.min(...ys) - room]
  return [x, y, Math.max(...xs) - x + room, Math.max(...ys) - y + room]
}

/** Gold ring around a tube, at `at` of its length. */
function ring(beads: Bead[], at: number, wide = 13): string {
  const spots = follow(beads)
  const i = Math.round(at * (spots.length - 1))
  const [x, y, r] = spots[i]
  const [p, q] = [spots[i - 1], spots[i + 1]]
  const turn = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI - 90
  const w = r + 4
  const h = wide / 2
  return `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(turn)})">${shaded(`M${-w} ${-h} Q0 ${h * 0.4} ${w} ${-h} Q${w + 3} 0 ${w} ${h} Q0 ${h * 2.4} ${-w} ${h} Q${-w - 3} 0 ${-w} ${-h}Z`, 'url(#band)', INK.gold, '', 4)}</g>`
}

function tentacle(i: number, tint: Tint, pivot: Point, beads: Bead[], rings: number[] = [], shadow: 'under' | 'deep' | '' = 'under'): Part {
  const d = tube(beads)
  const shift = beads[1][2] * 0.42
  return {
    name: `tentacle${i}`, box: around(beads, 16), pivot,
    svg: `${shaded(d, `url(#${tint}Shade)`, INK[tint], `
      <path d="${d}" fill="url(#${tint})" transform="translate(${-shift} ${-shift * 0.7})" filter="url(#blend)"/>
      ${sheen(beads, 0.3, 0.62, 0.35, 2.6)}${sheen(beads, 0.68, 0.9, 0.3, 2)}
      ${shadow && `<rect x="0" y="600" width="1200" height="460" fill="url(#${shadow})"/>`}`, 6)}${rings.map((at) => ring(beads, at)).join('')}`,
  }
}

/** More points between the beads, so small scallops stay round. */
const dense = (spots: Bead[]): Bead[] =>
  spots.flatMap((a, i) => {
    const b = spots[i + 1]
    return b ? [0, 0.17, 0.33, 0.5, 0.67, 0.83].map((t) => a.map((v, k) => v + (b[k] - v) * t) as Bead) : [a]
  })

/** How deep every ruffle hangs. Uneven on purpose, so the lace does not look like beads on a string. */
const LAPS = [0.8, 1.1, 0.7, 1, 1.15, 0.75, 1.05, 0.85]

/** Long ribbon with a ruffled edge on both sides, like the train of a gown. The ruffles droop, like cloth. */
function lace(i: number, tint: Tint, pivot: Point, beads: Bead[], waves: number, lap: number): Part {
  const spots = dense(follow(beads))
  const wave = (phase: number, size: number) => (t: number) => {
    const u = t * waves + phase
    const droop = (u % 1) ** 1.25
    return size * lap * LAPS[Math.floor(u) % 8] * (1 - t) ** 0.6 * Math.min(1, (1 - t) * 5 - 0.4 > 0 ? (1 - t) * 5 - 0.4 : 0) * Math.sin(Math.PI * droop) ** 0.7
  }
  const shape = (phase: number, size: number) =>
    `M${run(beside(spots, 1, wave(phase, size)))} L${run(beside(spots, -1, (t) => -wave(phase + 3.45, size)(t)).reverse())}Z`
  const [front, back] = [shape(0, 1), shape(0.5, 1.12)]
  const core = tube(beads.map(([x, y, w]) => [x, y, w * 0.6] as Bead))
  const crease = (side: 1 | -1, phase: number) =>
    Array.from({ length: waves }, (_, k) => (k + 1 - phase) / waves).filter((t) => t > 0.05 && t < 0.86).map((t) => {
      const at = Math.round(t * (spots.length - 1))
      const edge = beside(spots, side)[at]
      const inner = beside(spots, side * 0.25)[Math.max(0, at - 17)]
      const bend = beside(spots, side * 0.4)[Math.max(0, at - 5)]
      return nib(edge, bend, inner, 3.4 * (1 - t * 0.5), INK[tint], 0.6)
    }).join('')
  return {
    name: `tentacle${i}`, box: around(beads, lap * 1.4 + 14), pivot,
    svg: `${shaded(back, `url(#${tint}Shade)`, INK[tint], '<rect x="0" y="600" width="1200" height="260" fill="url(#deep)"/>', 6)}${shaded(front, `url(#${tint})`, INK[tint], `
      <path d="${front}" fill="none" stroke="#fff" stroke-width="15" opacity=".6" filter="url(#blend)"/>
      <path d="${core}" fill="url(#${tint}Shade)" opacity=".6" filter="url(#soft)" transform="translate(${n1(beads[1][2] * 0.3)} 0)"/>
      ${crease(1, 0)}${crease(-1, 0.45)}
      ${sheen(beads, 0.22, 0.5, 0.2, beads[1][2] * 0.12, '#fff', 0.85)}${sheen(beads, 0.55, 0.8, 0.2, beads[1][2] * 0.08)}
      <rect x="0" y="600" width="1200" height="260" fill="url(#deep)"/>`, 6)}`,
  }
}

const arm = (name: string, pivot: Point, beads: Bead[], rings: number[]): Part => ({ ...tentacle(0, 'lilac', pivot, beads, rings, ''), name })

// ---------------------------------------------------------------- gown

interface Tier { mid: number; half: number; top: number; waist: number; edge: number; sag: number; depths: number[]; fill: string; under: string; trim?: string }

/** One ruffle that runs around her: the lobes get narrower towards the sides, where they turn away. */
function tier({ mid, half, top, waist, edge, sag, depths, fill, under, trim = '#fff' }: Tier): string {
  const spread = 1.36
  const count = depths.length
  const spot = (i: number, down = 0): Point => {
    const a = -spread + (2 * spread * i) / count
    return [mid + (half * Math.sin(a)) / Math.sin(spread), edge + (sag * (Math.cos(a) - Math.cos(spread))) / (1 - Math.cos(spread)) + down]
  }
  const lobe = (from: number, to: number, depth: number, down = 0) => {
    const [a, b] = [spot(from, down), spot(to, down)]
    const lean = ((a[0] + b[0]) / 2 - mid) / half * depth * 0.7
    return `C${n1(a[0] + lean - (b[0] - a[0]) * 0.04)} ${n1(a[1] + depth)} ${n1(b[0] + lean + (b[0] - a[0]) * 0.04)} ${n1(b[1] + depth)} ${n1(b[0])} ${n1(b[1])}`
  }
  const [l, r] = [spot(0), spot(count)]
  const hem = depths.map((depth, i) => lobe(i, i + 1, depth)).join(' ')
  const d = `M${mid - waist} ${top} C${mid - waist - 6} ${n1((top + l[1]) / 2)} ${n1(l[0] + 26)} ${n1(l[1] - 26)} ${n1(l[0])} ${n1(l[1])} ${hem} C${n1(r[0] - 26)} ${n1(r[1] - 26)} ${mid + waist + 6} ${n1((top + r[1]) / 2)} ${mid + waist} ${top}Z`
  const inner = `M${n1(spot(0.5)[0])} ${n1(spot(0.5)[1] - 30)} L${spot(0.5).map(n1).join(' ')} ${depths.slice(1).map((depth, i) => lobe(i + 0.5, i + 1.5, depth * 0.8, 6)).join(' ')} L${n1(spot(count - 0.5)[0])} ${n1(spot(count - 0.5)[1] - 30)}Z`
  const folds = Array.from({ length: count - 1 }, (_, i) => {
    const [x, y] = spot(i + 1)
    const side = (x - mid) / half
    const up = (y - top) * 0.62
    const lean = -side * up * 0.42
    return `${patch(`M${n1(x)} ${n1(y + 5)} C${n1(x - 6)} ${n1(y - up * 0.4)} ${n1(x + lean - 18)} ${n1(y - up * 0.7)} ${n1(x + lean - 24)} ${n1(y - up * 1.3)} H${n1(x + lean + 24)} C${n1(x + lean + 18)} ${n1(y - up * 0.7)} ${n1(x + 6)} ${n1(y - up * 0.4)} ${n1(x)} ${n1(y + 5)}Z`, INK.gown, 0.24)}
      ${nib([x, y + 1], [x + lean * 0.3, y - up * 0.5], [x + lean, y - up], 3.2, INK.gown, 0.85)}`
  }).join('')
  return `${shaded(inner, under, INK.gown, '', 6)}
    ${shaded(d, fill, INK.gown, `${folds}
      <path d="M${l.map(n1).join(' ')} ${hem}" fill="none" stroke="${trim}" stroke-width="17" opacity="${trim === '#fff' ? 0.75 : 1}"/>`, 6)}`
}

// ---------------------------------------------------------------- bell

/** The bright upper edge, from the left lobe over the dome to the right lobe. */
const DOME = 'M206 530 C200 490 224 462 256 436 C288 410 300 384 308 344 C328 246 420 172 546 170 C672 172 764 246 784 344 C792 384 806 410 836 436 C868 462 886 490 880 530'
const HEM = 'C876 580 836 606 792 592 C770 626 724 634 696 618 C674 650 624 656 598 632 C570 662 512 662 484 632 C458 656 408 650 386 618 C358 634 312 626 290 592 C246 606 210 580 206 530'
const BELL = `${DOME} ${HEM}Z`
/** Gold hem that starts thin at the sides. */
const TRIM = `M880 530 ${HEM} C218 566 250 590 295 575 C318 610 356 616 390 600 C414 632 454 640 484 614 C514 644 568 644 598 614 C626 638 670 632 692 600 C722 616 764 608 787 575 C832 590 868 566 880 530Z`

/** Ruffled edge from point to point. The lobes hang out to the left of the walking direction. */
const ruffle = (points: Point[], depth: number) =>
  points.slice(1).map(([x, y], i) => {
    const [px, py] = points[i]
    const [dx, dy] = [x - px, y - py]
    const k = (depth * LAPS[i % 8] * 1.33) / Math.hypot(dx, dy)
    return `C${n1(px + dx * 0.04 - dy * k)} ${n1(py + dy * 0.04 + dx * k)} ${n1(x - dx * 0.04 - dy * k)} ${n1(y - dy * 0.04 + dx * k)} ${x} ${y}`
  }).join(' ')

// The robe opens a little left of the middle, because she is turned that way.
const HEM_L: Point[] = [[104, 884], [206, 934], [300, 960], [384, 962], [446, 936]]
const HEM_R: Point[] = [[662, 940], [734, 968], [822, 962], [914, 930], [1010, 872]]
const ROBE_L = `M350 590 C352 700 290 812 104 884 ${ruffle(HEM_L, 26)} C446 850 476 750 528 640 L540 580Z`
const ROBE_R = `M526 580 L544 640 C604 740 654 840 662 940 ${ruffle(HEM_R, 26)} C826 814 758 700 756 590Z`
const LOW_L: Point[] = [[180, 900], [252, 962], [330, 994], [404, 996], [462, 960]]
const LOW_R: Point[] = [[644, 964], [704, 1002], [784, 998], [866, 964], [938, 896]]
const under = (d: string, points: Point[]) => shaded(d, 'url(#frill)', INK.gown, `
  ${points.slice(1, -1).map(([x, y]) => nib([x, y], [x + (550 - x) * 0.06, y - 26], [x + (550 - x) * 0.16, y - 60], 3.2, INK.gown, 0.8)).join('')}
  <path d="M${points[0]} ${ruffle(points, 24)}" fill="none" stroke="#fff" stroke-width="16" opacity=".8"/>`, 6)
const robe = (d: string, front: string, folds: [Point, Point, Point][], stars: string) => shaded(d, 'url(#robe)', INK.gown, `
  ${folds.map(([a, b, c], i) => `${patch(`M${a} Q${b} ${c} L${c[0] + 30} ${c[1] + 4} Q${b[0] + 34} ${b[1] - 10} ${a}Z`, '#33247c', i % 2 ? 0.22 : 0.34)}${nib(a, b, c, 3.4, INK.gown, 0.8)}`).join('')}
  <path d="${d}" fill="none" stroke="${INK.gold}" stroke-width="27" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="url(#gold)" stroke-width="21" stroke-linejoin="round"/>
  <path d="${front}" fill="none" stroke="#fff6cc" stroke-width="3.5" stroke-linecap="round" opacity=".9"/>${stars}
  <path d="M320 570 H790 V690 C660 740 440 740 320 690Z" fill="#2c2278" opacity=".65" filter="url(#soft)"/>`, 6)

const STARS: [number, number, number, number][] = [
  [348, 340, 4, 0.8], [380, 300, 5, 0.9], [398, 356, 3, 0.7], [486, 372, 4, 0.8], [470, 404, 3, 0.6], [496, 520, 4, 0.8], [440, 548, 3, 0.7],
  [386, 520, 5, 0.9], [322, 498, 4, 0.8], [284, 540, 4, 0.8], [252, 506, 3, 0.7], [560, 560, 3.5, 0.7], [606, 520, 4, 0.8], [664, 566, 5, 0.9],
  [700, 466, 3, 0.7], [690, 532, 3, 0.8], [716, 402, 3.5, 0.8], [770, 560, 3.5, 0.8], [846, 492, 4, 0.8], [806, 470, 3, 0.8], [620, 348, 3, 0.7],
  [700, 270, 4, 0.8], [544, 356, 3, 0.7],
]
const NODES: [number, number, number][] = [[442, 334, 8], [508, 308, 9], [580, 338, 8], [656, 304, 10], [738, 344, 9], [774, 422, 8], [738, 498, 9]]
const BRANCH: [number, number, number][] = [[738, 498, 9], [650, 516, 7]]
const line = (nodes: [number, number, number][], color: string, width: number, extra: string) =>
  `<path d="M${nodes.map(([x, y]) => `${x} ${y}`).join(' L')}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`

// ---------------------------------------------------------------- crown

/** Crystal that grows from (x, y), leaning over by some degrees. Its left side is lit. */
function crystal(x: number, y: number, long: number, wide: number, lean: number, kind: 'A' | 'B' | 'C'): string {
  const ink = { A: '#2f5a9c', B: '#52389c', C: '#8a3f98' }[kind]
  return `<g transform="translate(${x} ${y}) rotate(${lean})">${shaded(`M${-wide * 0.8} 0 L${-wide} ${-long * 0.74} L${-wide * 0.1} ${-long} L${wide} ${-long * 0.68} L${wide * 0.8} 0Z`, `url(#crystal${kind})`, ink, `
    ${patch(`M${-wide * 0.1} ${-long} L${wide * 0.24} ${-long * 0.62} L${wide * 0.2} 0 H${wide * 2} V${-long}Z`, ink, 0.36)}
    ${patch(`M${-wide * 0.1} ${-long} L${wide * 0.24} ${-long * 0.62} L${wide} ${-long * 0.68}Z`, '#fff', 0.35)}
    ${patch(`M${-wide * 0.1} ${-long} L${-wide * 1.1} ${-long * 0.74} L${-wide * 0.5} ${-long * 0.66}Z`, '#fff', 0.75)}
    ${patch(`M${-wide * 0.55} ${-long * 0.58} L${-wide * 0.2} ${-long * 0.56} L${-wide * 0.25} ${-long * 0.2} L${-wide * 0.5} ${-long * 0.26}Z`, '#fff', 0.55)}`, 5.5)}</g>`
}

const CROWN = 'M424 204 C408 184 392 164 372 136 C402 156 432 172 458 184 C480 170 496 144 504 100 C511 142 520 166 533 180 L549 160 L565 180 C578 166 587 142 594 100 C602 144 618 170 640 184 C666 172 696 156 726 136 C706 164 690 184 674 204 Q549 282 424 204Z'
const BAND = 'M421 198 Q549 276 677 198 L671 232 Q549 312 427 232Z'
const gem = (x: number, y: number, w: number, h: number, fill: string, ink: string) =>
  shaded(`M${x} ${y - h} L${x + w} ${y} L${x} ${y + h} L${x - w} ${y}Z`, `url(#${fill})`, ink, `${patch(`M${x} ${y - h} L${x - w} ${y} L${x} ${y}Z`, '#fff', 0.55)}${patch(`M${x} ${y + h} L${x + w} ${y} L${x} ${y}Z`, ink, 0.3)}`, 4.5)

function antenna(name: string, beads: Bead[], [bx, by]: Point): Part {
  const d = tube(beads)
  const [px] = beads[0]
  const xs = [px, bx, ...beads.map(([x]) => x)]
  const ys = [by - 34, ...beads.map(([, y]) => y)]
  const [x, y] = [Math.min(...xs) - 66, Math.min(...ys) - 34]
  return {
    name, parent: 'bell', box: [x, y, Math.max(...xs) - x + 66, 300 - y], pivot: [px, 256],
    svg: `${glow(bx, by, 62, 'halo')}
      <path d="${d}" fill="url(#stalkShade)"/>
      <clipPath id="${name}"><path d="${d}"/></clipPath>
      <g clip-path="url(#${name})"><path d="${d}" fill="url(#stalk)" transform="translate(-2 -5)" filter="url(#blend)"/></g>
      <path d="${d}" fill="none" stroke="url(#stalkInk)" stroke-width="6"/>
      ${ring(beads, 0.4, 10)}
      ${shaded(`M${bx - 25} ${by} a25 25 0 1 0 50 0 a25 25 0 1 0 -50 0Z`, 'url(#bulb)', INK.bulb,
        `${patch(`M${bx - 25} ${by + 11} Q${bx + 13} ${by + 23} ${bx + 22} ${by - 18} L${bx + 38} ${by} L${bx + 10} ${by + 38} L${bx - 28} ${by + 32}Z`, '#d072d6', 0.45)}
         <ellipse cx="${bx - 9}" cy="${by - 10}" rx="9" ry="6" fill="#fff" transform="rotate(-35 ${bx - 9} ${by - 10})"/>`)}`,
  }
}

// ---------------------------------------------------------------- face

/** Glowing eye with a heavy upper lid. She looks down at you, so the iris sits low and to the left. */
function eye(d: string, lid: string, iris?: Point, wide = 17, tall = 30): string {
  return `
    <path d="${d}" fill="#49b4ff" stroke="#49b4ff" stroke-width="28" stroke-linejoin="round" opacity=".6" filter="url(#gleam)"/>
    <path d="${d}" fill="#7fd2ff" stroke="#7fd2ff" stroke-width="15" stroke-linejoin="round" opacity=".7" filter="url(#shine)"/>
    ${shaded(d, 'url(#eye)', INK.eye, iris ? `
      <ellipse cx="${iris[0]}" cy="${iris[1]}" rx="${wide}" ry="${tall}" fill="url(#iris)"/>
      <ellipse cx="${iris[0]}" cy="${iris[1] - 2}" rx="${wide * 0.2}" ry="${tall * 0.67}" fill="#1a1a66"/>
      <ellipse cx="${iris[0] - wide * 0.42}" cy="${iris[1] - 4}" rx="4.5" ry="5.5" fill="#fff"/>` : '', 5)}
    <path d="${lid}" fill="${INK.eye}" stroke="${INK.eye}" stroke-width="4" stroke-linejoin="round"/>`
}

export const queenArt: RigArt = {
  textureScale: 0.5,
  origin: [545, 1415],
  defs,
  parts: [
    { name: 'aura', box: [50, 110, 1014, 920], pivot: [540, 460], svg: `<g fill="#e6dcff" stroke="#e6dcff" stroke-width="22" opacity=".75" filter="url(#dusk)"><path d="${BELL}"/><path d="${ROBE_L}"/><path d="${ROBE_R}"/></g>` },
    { name: 'sparkL', box: [5, 295, 130, 130], pivot: [70, 360], svg: `${glow(70, 360, 60, 'gilt')}${sparkle(70, 360, 44, '#ffdf8a')}${sparkle(70, 360, 26, '#fffbe4')}` },
    { name: 'sparkR', box: [935, 325, 150, 150], pivot: [1010, 400], svg: `${glow(1010, 400, 72, 'gilt')}${sparkle(1010, 400, 54, '#ffdf8a')}${sparkle(1010, 400, 34, '#fffbe4')}` },
    {
      name: 'train', box: [280, 580, 560, 490], pivot: [540, 610],
      svg: shaded(`M360 600 C350 740 330 860 300 940 ${ruffle([[300, 940], [380, 976], [468, 1004], [556, 1014], [648, 1006], [734, 978], [820, 930]], 26)} C780 850 756 740 750 600Z`, 'url(#lining)', INK.gown, `
        ${[[470, 700, 468, 1004], [548, 680, 556, 1014], [620, 700, 648, 1006]].map(([a, b, c, d]) => nib([a, b], [(a + c) / 2, (b + d) / 2], [c, d], 9, '#7a66d0', 0.6)).join('')}
        <path d="M300 940 ${ruffle([[300, 940], [380, 976], [468, 1004], [556, 1014], [648, 1006], [734, 978], [820, 930]], 26)}" fill="none" stroke="#c8b4f4" stroke-width="16"/>`, 6),
    },
    arm('armL', [360, 640], [[400, 612, 17], [310, 668, 18], [206, 686, 19], [100, 650, 18], [40, 566, 15], [52, 486, 12], [108, 462, 8], [134, 504, 5], [104, 526, 3]], [0.54]),
    arm('armR', [730, 640], [[690, 612, 17], [780, 660, 18], [874, 652, 19], [968, 690, 18], [1020, 770, 15], [1096, 784, 12], [1136, 728, 8], [1106, 690, 5], [1078, 716, 3]], [0.54]),
    tentacle(0, 'pink', [300, 850], [[340, 760, 13], [280, 900, 14], [190, 980, 14], [106, 1016, 13], [60, 1086, 12], [96, 1160, 10], [60, 1226, 7], [4, 1222, 3]]),
    tentacle(1, 'pink', [820, 850], [[770, 760, 13], [846, 900, 14], [940, 946, 14], [1036, 952, 13], [1090, 1020, 12], [1060, 1104, 10], [1098, 1170, 7], [1146, 1136, 3]]),
    tentacle(2, 'blue', [360, 880], [[390, 760, 15], [350, 940, 15], [280, 1030, 15], [206, 1100, 14], [226, 1186, 11], [172, 1254, 7], [116, 1246, 3]], [0.6]),
    tentacle(3, 'blue', [740, 880], [[700, 760, 15], [754, 940, 15], [842, 1030, 15], [924, 1106, 14], [900, 1200, 11], [956, 1284, 7], [1020, 1282, 3]], [0.6]),
    tentacle(4, 'violet', [480, 700], [[486, 650, 17], [474, 830, 17], [446, 1000, 16], [396, 1090, 15], [428, 1184, 12], [384, 1264, 8], [336, 1284, 3]], [], 'deep'),
    tentacle(5, 'violet', [610, 700], [[606, 650, 17], [618, 830, 17], [650, 1000, 16], [690, 1090, 15], [650, 1190, 12], [694, 1290, 8], [748, 1318, 3]], [], 'deep'),
    lace(6, 'pink', [450, 700], [[462, 640, 24], [448, 800, 28], [412, 950, 28], [330, 1060, 26], [340, 1170, 18], [272, 1256, 10], [250, 1330, 1]], 10, 26),
    lace(7, 'pink', [640, 700], [[626, 640, 24], [640, 800, 28], [694, 950, 28], [792, 1050, 26], [782, 1150, 18], [848, 1220, 10], [860, 1286, 1]], 10, 26),
    lace(8, 'blue', [545, 700], [[545, 640, 32], [540, 800, 38], [528, 960, 42], [574, 1080, 36], [522, 1190, 25], [568, 1280, 13], [556, 1356, 1]], 10, 34),
    {
      name: 'skirt', box: [88, 540, 940, 500], pivot: [540, 610],
      svg: `${under(`M350 690 C330 780 270 850 180 900 ${ruffle(LOW_L, 24)} L470 780Z`, LOW_L)}${under(`M620 780 L644 964 ${ruffle(LOW_R, 24)} C840 850 780 780 756 690Z`, LOW_R)}
        ${robe(ROBE_L, 'M445 926 C448 850 478 750 524 654', [[[206, 934], [330, 830], [384, 670]], [[300, 960], [390, 830], [420, 670]], [[384, 962], [430, 830], [468, 670]]], `${sparkle(336, 890, 15, '#ffe9ac')}${sparkle(236, 890, 10, '#ffe9ac')}${dot(286, 852, 4)}${dot(410, 900, 4)}${dot(376, 800, 4)}${sparkle(434, 772, 8, '#ffe9ac')}${dot(456, 716, 3)}`)}
        ${robe(ROBE_R, 'M660 926 C652 840 604 744 550 654', [[[734, 968], [682, 830], [616, 670]], [[822, 962], [724, 830], [664, 670]], [[914, 930], [780, 830], [708, 670]]], `${sparkle(784, 900, 15, '#ffe9ac')}${sparkle(904, 878, 10, '#ffe9ac')}${dot(846, 850, 4)}${dot(702, 900, 4)}${dot(744, 800, 4)}${sparkle(664, 780, 8, '#ffe9ac')}${dot(640, 720, 3)}`)}
        ${tier({ mid: 545, half: 222, top: 600, waist: 196, edge: 652, sag: 50, depths: [24, 32, 36, 30, 34, 28, 24], fill: 'url(#collar2)', under: '#4a3a92' })}
        ${tier({ mid: 543, half: 212, top: 560, waist: 190, edge: 610, sag: 50, depths: [26, 34, 30, 36, 32, 28], fill: 'url(#collar)', under: '#5a4aa8' })}`,
    },
    {
      name: 'bell', box: [194, 158, 698, 512], pivot: [540, 610],
      svg: shaded(BELL, 'url(#rim)', INK.bell, `
        <path d="M262 530 C246 496 284 470 318 446 C350 420 346 356 380 298 C424 238 480 220 548 218 C636 220 706 256 734 334 C748 392 770 432 802 460 C840 486 846 512 824 536 C780 572 680 576 540 592 C400 584 300 572 262 530Z" fill="url(#night)" filter="url(#dusk)"/>
        <ellipse cx="410" cy="300" rx="110" ry="36" fill="#e07fe6" opacity=".9" filter="url(#cloudy)" transform="rotate(-46 410 300)"/>
        <ellipse cx="700" cy="250" rx="70" ry="28" fill="#78dcf6" opacity=".85" filter="url(#cloudy)" transform="rotate(40 700 250)"/>
        <ellipse cx="256" cy="500" rx="26" ry="40" fill="#7fd6f2" opacity=".9" filter="url(#cloudy)"/>
        <ellipse cx="490" cy="450" rx="170" ry="56" fill="#1d1a5c" opacity=".75" filter="url(#cloudy)"/>
        <path d="M560 600 C640 560 690 500 730 440 C760 396 770 360 756 320 C800 380 820 420 790 470 C750 540 680 590 600 610Z" fill="#a050e4" opacity=".85" filter="url(#dusk)"/>
        <path d="M610 580 C680 540 720 490 752 440 C768 412 776 396 774 376 C796 420 786 456 758 494 C722 540 680 572 620 594Z" fill="#ff94e6" opacity=".7" filter="url(#dusk)"/>
        <ellipse cx="820" cy="486" rx="26" ry="36" fill="#74dcf8" opacity=".55" filter="url(#dusk)"/>
        <path d="M880 530 ${HEM}" fill="none" stroke="#e8c4f6" stroke-width="62" opacity=".8" filter="url(#soft)"/>
        <path d="${DOME}" fill="none" stroke="url(#glass)" stroke-width="54" opacity=".45" filter="url(#soft)"/>
        <path d="${DOME}" fill="none" stroke="url(#glass)" stroke-width="30" filter="url(#blend)"/>
        <path d="${TRIM}" fill="url(#gold)" stroke="${INK.gold}" stroke-width="4"/>
        ${STARS.map((s) => dot(...s)).join('')}
        ${line(NODES, '#ffcf8a', 13, 'opacity=".35" filter="url(#blend)"')}${line(BRANCH, '#ffcf8a', 13, 'opacity=".35" filter="url(#blend)"')}
        ${line(NODES, '#fff4d8', 4.5, 'opacity=".9"')}${line(BRANCH, '#fff4d8', 4.5, 'opacity=".9"')}
        ${[...NODES, ...BRANCH].map(([x, y, r]) => glow(x, y, r * 2.8, 'node') + dot(x, y, r, 1)).join('')}
        ${glow(812, 520, 36, 'gilt')}${sparkle(812, 520, 26, '#ffd98c')}${sparkle(812, 520, 17, '#fff8dc')}
        <ellipse cx="366" cy="286" rx="40" ry="13" fill="#fff8e8" opacity=".95" filter="url(#blend)" transform="rotate(-56 356 284)"/>
        <ellipse cx="248" cy="474" rx="24" ry="9" fill="#fff8e8" opacity=".9" filter="url(#blend)" transform="rotate(-44 248 474)"/>`, 6.5),
    },
    antenna('antennaL', [[412, 296, 9], [404, 236, 9], [364, 168, 8], [296, 124, 8], [222, 130, 7], [176, 172, 6], [162, 212, 6]], [158, 232]),
    antenna('antennaR', [[682, 296, 9], [692, 236, 9], [734, 168, 8], [806, 128, 8], [882, 140, 7], [924, 184, 6], [934, 222, 6]], [936, 242]),
    {
      name: 'eyes', parent: 'bell', box: [270, 340, 480, 170], pivot: [500, 440],
      svg: eye('M334 404 C366 406 412 422 436 468 C404 480 368 472 354 448 C344 432 338 420 334 404Z', 'M312 380 C366 390 420 412 437 469 C408 430 372 414 340 410 C328 404 318 396 312 380Z', [376, 442], 17)
        + eye('M686 396 C644 400 574 420 540 468 C584 484 636 474 660 444 C674 428 682 412 686 396Z', 'M712 370 C648 382 564 408 539 469 C574 430 628 412 678 404 C692 398 704 388 712 370Z', [602, 446], 20),
    },
    {
      name: 'eyesHurt', parent: 'bell', hidden: true, box: [260, 340, 500, 200], pivot: [500, 440],
      // The far eye is squeezed shut, the near one glares through the pain.
      svg: eye('M326 440 C358 464 398 474 440 474 C396 490 348 482 326 440Z', 'M308 416 C358 424 416 438 441 474 C402 470 360 458 326 440 C316 434 310 426 308 416Z')
        + eye('M690 404 C646 412 572 434 536 472 C586 484 646 472 690 404Z', 'M714 380 C652 392 560 418 534 473 C580 446 634 428 684 416 C698 408 708 396 714 380Z', [606, 460], 15, 20)
        + [[[470, 408], [474, 430], [464, 452]], [[504, 404], [500, 428], [510, 452]], [[328, 474], [346, 494], [376, 502]], [[636, 494], [668, 482], [690, 452]]]
          .map(([a, b, c]) => nib(a as Point, b as Point, c as Point, 3.4, '#8fcfff', 0.75)).join(''),
    },
    {
      name: 'crown', parent: 'bell', box: [355, 0, 390, 310], pivot: [549, 250],
      svg: `<g transform="rotate(3 549 250)">
        ${crystal(458, 214, 158, 22, -27, 'C')}${crystal(640, 214, 158, 22, 27, 'B')}
        ${crystal(492, 215, 172, 25, -14, 'B')}${crystal(606, 215, 172, 25, 14, 'C')}${crystal(549, 215, 206, 30, 0, 'A')}
        ${shaded(CROWN, 'url(#gold)', INK.gold, `
          ${patch('M504 100 L533 180 L528 250 Q514 180 504 100Z M594 100 L640 184 L632 240 Q606 180 594 100Z M726 136 L674 204 L650 230 Q688 184 726 136Z M372 136 L458 184 L450 240 Q412 184 372 136Z', '#b5651c', 0.35)}
          ${nib([384, 147], [408, 174], [430, 200], 2.4, '#fffbe0')}${nib([501, 118], [490, 168], [474, 196], 2.4, '#fffbe0')}${nib([592, 118], [584, 168], [572, 192], 2.2, '#fffbe0')}${nib([462, 216], [500, 232], [524, 236], 1.8, INK.gold, 0.6)}${nib([560, 238], [600, 234], [640, 216], 1.8, INK.gold, 0.6)}`, 5.5)}
        ${shaded(BAND, 'url(#band)', INK.gold, `${nib([430, 214], [500, 254], [580, 246], 2.6, '#fffef0')}`, 5.5)}
        ${gem(536, 228, 24, 38, 'ruby', '#7a2a6a')}${gem(462, 236, 9, 12, 'gem', '#285a9c')}${gem(612, 243, 10, 13, 'gem', '#285a9c')}</g>`,
    },
  ],
}
