import { gradient, nib, patch, radial, shaded, softFilter, type Part, type RigArt } from './rig'

// The mage's glowing staff stands on its left, so this creature is lit from the upper left,
// like in the concept art. Shadows fall to the lower right.
const INK = { bell: '#4a4380', blue: '#3f4b88', pink: '#6d4286', lilac: '#514a8c', opal: '#58488f', bulb: '#8b4b8a', face: '#2a2050' }

type Point = [number, number]
/** A point on the middle of a tube, with half the width of the tube there. */
type Bead = [x: number, y: number, r: number]

const defs = [
  softFilter(9),
  '<filter id="blend" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.5"/></filter>',
  '<filter id="flush" x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>',
  '<filter id="cloudy" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="24"/></filter>',
  '<linearGradient id="pearl" x1="0.2" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="#fdf1f1"/><stop offset=".3" stop-color="#f3dcf0"/><stop offset=".55" stop-color="#dff0f0"/><stop offset=".78" stop-color="#c2efef"/><stop offset="1" stop-color="#aadcf6"/></linearGradient>',
  '<linearGradient id="dusk" x1="0" y1="0" x2="1" y2="0.6"><stop offset="0" stop-color="#9cc0ea"/><stop offset=".6" stop-color="#92aee6"/><stop offset="1" stop-color="#ab9fe4"/></linearGradient>',
  gradient('frill', [[0, '#a3a6e6'], [0.45, '#cbc6f3'], [1, '#f6e6f6']]),
  gradient('pink', [[0, '#9fb8ec'], [0.35, '#cbc8f4'], [0.6, '#f6cfe8'], [1, '#f9b4da']]),
  gradient('pinkShade', [[0, '#7f90d4'], [0.35, '#a49ce0'], [0.6, '#d59fdb'], [1, '#de8dc8']]),
  gradient('blue', [[0, '#8ccbea'], [0.4, '#b9ecef'], [0.7, '#c6d6f8'], [1, '#93d2f3']]),
  gradient('blueShade', [[0, '#6f96d4'], [0.45, '#94abe6'], [0.7, '#a9a3e6'], [1, '#6fa6de']]),
  gradient('lilac', [[0, '#8f8fd4'], [0.55, '#bcaae6'], [1, '#b4dcea']]),
  gradient('lilacShade', [[0, '#7674be'], [0.55, '#9a88d0'], [1, '#84b2d6']]),
  gradient('opal', [[0, '#a5b0ea'], [0.35, '#d6c6f2'], [0.6, '#f8d8e8'], [1, '#b4e4ee']]),
  gradient('opalShade', [[0, '#8088cf'], [0.4, '#ae9ae0'], [0.65, '#cda3dc'], [1, '#82b4d8']]),
  '<linearGradient id="under" gradientUnits="userSpaceOnUse" x1="0" y1="515" x2="0" y2="590"><stop offset="0" stop-color="#4b4a9a" stop-opacity=".6"/><stop offset="1" stop-color="#4b4a9a" stop-opacity="0"/></linearGradient>',
  // The antennae melt into the bell at the bottom.
  ...[['stalk', '#c4e6fb'], ['stalkShade', '#9db6ea'], ['stalkInk', INK.blue]].map(([id, color]) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="150" x2="0" y2="192"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient>`),
  radial('bulb', [[0, '#fffce4'], [0.35, '#ffeadb'], [0.7, '#fbc6e6'], [1, '#e79ddb']], 'cx="0.42" cy="0.4" r="0.62"'),
  radial('halo', [[0, '#ffd9f2', 0.9], [0.55, '#ffc4ec', 0.45], [1, '#ffc4ec', 0]]),
  radial('glint', [[0, '#fffbe6', 1], [0.25, '#fff6e0', 0.8], [0.6, '#fff3e4', 0.25], [1, '#fff3e4', 0]]),
  '<linearGradient id="gem" x1="0" y1="0" x2="0.15" y2="1"><stop offset="0" stop-color="#2b2157"/><stop offset=".45" stop-color="#4a3385"/><stop offset=".8" stop-color="#7a4bb8"/><stop offset="1" stop-color="#9a5fd0"/></linearGradient>',
].join('')

// ---------------------------------------------------------------- tubes

/** A smooth curve pulled along by the beads. It passes near them instead of through them, so it never kinks. */
function follow(beads: Bead[]): Bead[] {
  const last = beads.length - 1
  const at = (i: number) => beads[Math.max(0, Math.min(last, i))]
  const spots: Bead[] = []
  for (let i = -1; i <= last; i++) {
    for (let s = 0; s < 8; s++) {
      const t = s / 8
      const weights = [(1 - t) ** 3, 3 * t ** 3 - 6 * t * t + 4, -3 * t ** 3 + 3 * t * t + 3 * t + 1, t ** 3]
      spots.push([0, 1, 2].map((k) => weights.reduce((sum, w, j) => sum + (w * at(i - 1 + j)[k]) / 6, 0)) as Bead)
    }
  }
  return [...spots.slice(1), beads[last]]
}

/** Points beside the curve: `across` runs from -1 (right edge when it hangs down) to 1 (left edge). */
const beside = (spots: Bead[], across: number, extra = (_: number) => 0) =>
  spots.map(([x, y, r], i): Point => {
    const [p, q] = [spots[Math.max(0, i - 1)], spots[Math.min(spots.length - 1, i + 1)]]
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
    const off = r * across + extra(i / (spots.length - 1))
    return [x - ((q[1] - p[1]) / len) * off, y + ((q[0] - p[0]) / len) * off]
  })

const run = (points: Point[]) => points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')

/** Outline of a tube with a round tip. The start stays open, because it is always hidden. */
function tube(beads: Bead[]): string {
  const spots = follow(beads)
  const r = beads[beads.length - 1][2]
  return `M${run(beside(spots, 1))} A${r} ${r} 0 0 0 ${run(beside(spots, -1).reverse())}`
}

/** Pointed stroke of light that follows a tube over part of its length. */
function sheen(beads: Bead[], from: number, to: number, across: number, width: number, color = '#fff', opacity = 0.8): string {
  const all = follow(beads)
  const spots = all.slice(Math.round(from * all.length), Math.round(to * all.length))
  const swell = (t: number) => Math.sin(Math.PI * t) * width
  return patch(`M${run(beside(spots, across, swell))} L${run(beside(spots, across, (t) => -swell(t)).reverse())}Z`, color, opacity)
}

type Tint = 'pink' | 'blue' | 'lilac' | 'opal'
type Light = [from: number, to: number, across: number, width: number, color?: string, opacity?: number]

/** The lit side is the same tube, moved towards the light, so the shadow always falls to the lower right. */
function tentacle(i: number, tint: Tint, beads: Bead[], lights: Light[] = [], extra = ''): Part {
  const d = tube(beads)
  const shift = beads[1][2] * 0.42
  const xs = beads.flatMap(([x, , r]) => [x - r, x + r])
  const ys = beads.flatMap(([, y, r]) => [y - r, y + r])
  const [x, y] = [Math.min(...xs) - 14, Math.min(...ys) - 14]
  return {
    name: `tentacle${i}`,
    box: [x, y, Math.max(...xs) - x + 14, Math.max(...ys) - y + 14],
    pivot: [beads[0][0], 506],
    svg: shaded(d, `url(#${tint}Shade)`, INK[tint], `
      <path d="${d}" fill="url(#${tint})" transform="translate(${-shift} ${-shift * 0.7})" filter="url(#blend)"/>
      ${lights.map((light) => sheen(beads, ...light)).join('')}${extra}
      <rect x="0" y="440" width="920" height="150" fill="url(#under)"/>`, 6),
  }
}

const dot = (x: number, y: number, r: number, opacity = 0.9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${opacity}"/>`
const glint = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#glint)"/>`

function antenna(name: string, beads: Bead[], [bx, by]: Point): Part {
  const d = tube(beads)
  const [px] = beads[0]
  const x = Math.min(px, bx) - 62
  return {
    name,
    parent: 'bell',
    box: [x, by - 62, Math.abs(px - bx) + 124, 200],
    pivot: [px, 172],
    svg: `
      <circle cx="${bx}" cy="${by}" r="56" fill="url(#halo)"/>
      <path d="${d}" fill="url(#stalkShade)"/>
      <clipPath id="${name}"><path d="${d}"/></clipPath>
      <g clip-path="url(#${name})"><path d="${d}" fill="url(#stalk)" transform="translate(0 -7)" filter="url(#blend)"/>${sheen(beads, 0.4, 0.95, bx < px ? 0.35 : -0.35, 2.4)}</g>
      <path d="${d}" fill="none" stroke="url(#stalkInk)" stroke-width="6"/>
      ${shaded(`M${bx - 31} ${by} a31 31 0 1 0 62 0 a31 31 0 1 0 -62 0Z`, 'url(#bulb)', INK.bulb,
        `${patch(`M${bx - 28} ${by + 12} Q${bx + 14} ${by + 26} ${bx + 24} ${by - 20} L${bx + 40} ${by} L${bx + 10} ${by + 40} L${bx - 30} ${by + 34}Z`, '#d47fd0', 0.4)}
         <ellipse cx="${bx - 10}" cy="${by - 12}" rx="10" ry="7" fill="#fff" transform="rotate(-35 ${bx - 10} ${by - 12})"/>${dot(bx + 13, by + 14, 3.5)}`)}`,
  }
}

// ---------------------------------------------------------------- bell and face

const BELL =
  'M312 163 C262 166 198 205 198 287 C150 298 130 342 131 382 C132 440 178 474 240 472 L262 473 C290 487 325 484 352 474 C392 506 466 506 507 477 C545 497 600 496 628 475 C700 492 776 462 777 380 C777 336 752 300 711 287 C710 218 672 164 596 167 C590 156 584 148 576 140 C540 108 500 97 455 97 C405 97 360 114 328 142 C320 150 316 156 312 163Z'
const SKIRT =
  'M280 462 C256 474 238 492 240 507 C243 526 276 530 302 516 C318 546 356 544 379 524 C400 556 456 556 484 528 C508 552 554 550 579 518 C604 536 652 530 654 502 C654 488 644 476 632 462Z'

const eye = (x: number, y: number, rx: number, ry: number, tilt: number) => `
  <g transform="rotate(${tilt} ${x} ${y})">
    <ellipse cx="${x}" cy="${y}" rx="${rx + 4}" ry="${ry + 4}" fill="#fff" opacity=".55"/>
    ${shaded(`M${x - rx} ${y} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`, 'url(#gem)', INK.face,
      `<ellipse cx="${x}" cy="${y + ry * 0.62}" rx="${rx * 0.72}" ry="${ry * 0.4}" fill="#b06fdc" opacity=".8" filter="url(#blend)"/>
       <path d="M${x - rx * 0.62} ${y + ry * 0.62} Q${x} ${y + ry * 1.08} ${x + rx * 0.62} ${y + ry * 0.62} Q${x} ${y + ry * 0.82} ${x - rx * 0.62} ${y + ry * 0.62}Z" fill="#f0b6f4" opacity=".9"/>
       <ellipse cx="${x}" cy="${y - ry * 0.05}" rx="${rx * 0.5}" ry="${ry * 0.42}" fill="#1f1746" opacity=".6" filter="url(#blend)"/>`, 7)}
  </g>
  <ellipse cx="${x - rx * 0.24}" cy="${y - ry * 0.4}" rx="${rx * 0.37}" ry="${ry * 0.31}" fill="#fff"/>
  <circle cx="${x + rx * 0.34}" cy="${y + ry * 0.36}" r="${rx * 0.2}" fill="#f7e2ff"/>`

/** Follows the concept art, which was measured on an area of 920 by 880. */
export const jellyfishArt: RigArt = {
  textureScale: 0.54,
  origin: [452, 836],
  defs,
  parts: [
    tentacle(0, 'pink', [[292, 486, 14], [292, 530, 14], [282, 572, 16], [240, 602, 16], [203, 626, 16], [198, 660, 15], [215, 684, 13]], [[0.5, 0.85, 0.4, 2.6]]),
    tentacle(1, 'pink', [[606, 486, 14], [611, 533, 14], [628, 570, 15], [666, 588, 15], [710, 604, 15], [729, 638, 14], [724, 664, 13]], [[0.38, 0.68, -0.4, 2.6]]),
    tentacle(2, 'blue', [[334, 486, 17], [334, 560, 17], [338, 620, 17], [334, 664, 16], [316, 696, 14], [290, 706, 12]]),
    tentacle(3, 'lilac', [[380, 486, 21], [377, 550, 21], [364, 600, 21], [378, 644, 19], [404, 666, 15], [416, 690, 10]]),
    tentacle(4, 'blue', [[572, 486, 18], [566, 545, 18], [592, 584, 16], [592, 622, 14]]),
    tentacle(5, 'lilac', [[500, 486, 28], [495, 550, 29], [494, 600, 28], [526, 640, 21], [548, 668, 17], [572, 696, 15], [562, 718, 12]], [[0.3, 0.6, 0.45, 3.4, '#e6dcfc']]),
    tentacle(6, 'pink', [[354, 486, 21], [356, 540, 19], [334, 584, 21], [324, 630, 23], [352, 664, 22], [390, 690, 19], [402, 724, 16], [380, 750, 14]], [[0.3, 0.58, 0.45, 4], [0.66, 0.86, 0.35, 2.6]]),
    tentacle(7, 'opal', [[533, 486, 21], [531, 550, 19], [545, 600, 21], [578, 638, 21], [622, 648, 20], [642, 686, 17], [629, 724, 14]], [[0.28, 0.55, 0.45, 4], [0.68, 0.86, 0.3, 2.4]], glint(574, 618, 20)),
    tentacle(8, 'blue', [[432, 486, 40], [434, 545, 40], [424, 600, 38], [468, 640, 33], [485, 678, 26], [469, 714, 24], [493, 742, 21], [525, 758, 16], [531, 788, 13]], [[0.2, 0.62, 0.5, 8, '#ecd0f6', 0.9], [0.24, 0.5, 0.68, 2.6], [0.6, 0.86, 0.45, 3]], `${glint(424, 590, 22)}${dot(424, 588, 6)}`),
    {
      name: 'skirt',
      box: [225, 450, 445, 115],
      pivot: [447, 480],
      svg: shaded(SKIRT, 'url(#frill)', INK.bell, `
        ${patch('M220 440 H680 V474 C656 492 604 506 566 506 C540 506 520 500 507 492 C470 516 396 516 352 488 C316 500 262 496 220 470Z', '#7b7fd0', 0.6)}
        ${[[302, 516, 9], [379, 524, 4], [484, 528, -4], [579, 518, -9]].map(([x, y, lean]) => `
          ${patch(`M${x} ${y + 4} C${x - 5} ${y - 16} ${x - 15 + lean} ${y - 30} ${x - 22 + lean} ${y - 46} H${x + 22 + lean} C${x + 15 + lean} ${y - 30} ${x + 5} ${y - 16} ${x} ${y + 4}Z`, '#8f8bd8', 0.5)}
          ${nib([x, y], [x + lean * 0.3, y - 14], [x + lean, y - 28], 2.6, INK.bell, 0.85)}`).join('')}
        ${nib([272, 516], [272, 504], [280, 494], 2, '#7d78c4', 0.8)}${nib([340, 536], [338, 522], [344, 508], 2, '#7d78c4', 0.8)}${nib([452, 544], [452, 530], [446, 514], 2, '#7d78c4', 0.8)}${nib([546, 538], [548, 524], [542, 510], 2, '#7d78c4', 0.8)}${nib([634, 520], [634, 510], [626, 498], 2, '#7d78c4', 0.8)}
        ${nib([250, 506], [262, 522], [292, 514], 4, '#fff', 0.8)}${nib([318, 526], [342, 540], [368, 526], 4, '#fff', 0.8)}${nib([394, 534], [430, 552], [470, 532], 4, '#fff', 0.8)}${nib([498, 532], [532, 546], [566, 526], 4, '#fff', 0.8)}${nib([592, 520], [624, 530], [644, 508], 4, '#fff', 0.8)}
        ${dot(258, 504, 6)}${dot(324, 516, 6)}${dot(406, 526, 4.5)}${dot(422, 529, 6)}${dot(516, 526, 5.5)}${dot(606, 512, 5)}`, 6),
    },
    {
      name: 'bell',
      box: [118, 84, 672, 425],
      pivot: [450, 480],
      svg: `
        ${shaded(BELL, 'url(#dusk)', INK.bell, `
          <path d="M240 472 L262 473 C290 487 325 484 352 474 C392 506 466 506 507 477 C545 497 600 496 628 475 C700 492 776 462 777 380 C777 336 752 300 711 287 C710 250 700 220 680 198" fill="none" stroke="#d9c4f5" stroke-width="36" filter="url(#soft)"/>
          <path d="M628 475 C700 492 776 462 777 380 C777 356 770 336 758 320" fill="none" stroke="#f8b4de" stroke-width="42" filter="url(#soft)"/>
          <path d="M140 420 C160 464 200 474 262 473" fill="none" stroke="#e6c4f0" stroke-width="34" filter="url(#soft)"/>
          <path d="M80 40 H640 V174 C668 192 676 232 660 268 C656 278 650 284 640 287 C692 296 718 336 706 378 C696 402 660 408 640 392 C632 425 590 452 548 448 C530 446 516 442 508 436 C480 470 388 472 340 440 C300 456 250 446 228 420 C200 440 160 432 140 398 L80 380Z" fill="url(#pearl)" filter="url(#blend)"/>
          <ellipse cx="330" cy="225" rx="150" ry="52" fill="#ffc4e2" opacity=".85" filter="url(#cloudy)" transform="rotate(-22 330 225)"/>
          <ellipse cx="490" cy="180" rx="60" ry="50" fill="#e4cffa" opacity=".8" filter="url(#cloudy)"/>
          <ellipse cx="590" cy="220" rx="50" ry="44" fill="#b4f2e6" opacity=".7" filter="url(#cloudy)"/>
          <ellipse cx="420" cy="360" rx="150" ry="50" fill="#d2f7ea" opacity=".6" filter="url(#cloudy)"/>
          <ellipse cx="600" cy="300" rx="44" ry="34" fill="#f0d8f4" opacity=".7" filter="url(#cloudy)"/>
          ${patch('M322 158 C262 160 198 205 198 292 C214 238 254 192 334 172Z', '#fffdf0', 0.9)}
          ${patch('M212 285 C150 296 128 342 132 412 C144 356 166 314 212 285Z', '#fffdf4', 0.85)}
          ${patch('M322 150 C360 114 405 95 455 95 C500 95 544 108 582 146 C540 120 496 114 452 115 C404 116 366 130 336 158 Q326 162 322 150Z', '#fffef4', 0.9)}
          <ellipse cx="393" cy="160" rx="42" ry="21" fill="#fffbdc" opacity=".9" filter="url(#blend)" transform="rotate(-32 393 160)"/>
          <ellipse cx="264" cy="216" rx="28" ry="12" fill="#fffbe2" opacity=".85" filter="url(#blend)" transform="rotate(-30 264 216)"/>
          ${glint(343, 206, 18)}${glint(554, 246, 24)}${glint(663, 337, 44)}
          ${dot(459, 139, 9, 0.8)}${dot(200, 335, 8, 0.75)}${dot(706, 396, 6, 0.6)}${dot(706, 424, 7, 0.6)}
          <ellipse cx="252" cy="378" rx="32" ry="17" fill="#ff93b0" opacity=".68" filter="url(#flush)"/>
          <ellipse cx="566" cy="389" rx="35" ry="18" fill="#ff93b0" opacity=".68" filter="url(#flush)"/>`, 6)}
        ${nib([262, 473], [240, 460], [228, 438], 4, INK.bell)}${nib([628, 475], [644, 462], [650, 442], 4, INK.bell)}
        ${nib([198, 287], [212, 284], [226, 288], 4, INK.bell, 0.7)}${nib([711, 287], [696, 284], [680, 290], 4, INK.bell, 0.7)}
        ${shaded('M366 360 C374 368 390 368 402 361 C414 369 432 368 443 360 C442 388 426 409 406 409 C386 409 369 388 366 360Z', '#8e2f55', INK.face,
          `<ellipse cx="408" cy="396" rx="25" ry="19" fill="#f08ba0"/>${nib([392, 388], [406, 378], [420, 384], 3, '#ffc2cc', 0.9)}`, 5)}`,
    },
    { name: 'eyes', parent: 'bell', box: [255, 270, 315, 125], pivot: [412, 331], svg: `${eye(306, 328, 34, 42, 6)}${eye(516, 334, 36, 43, -4)}` },
    {
      name: 'eyesHurt',
      parent: 'bell',
      hidden: true,
      box: [255, 270, 315, 125],
      pivot: [412, 331],
      svg: `<path d="M276 298 L334 328 L276 358 M546 304 L488 334 L546 364" fill="none" stroke="${INK.face}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`,
    },
    antenna('antennaL', [[345, 194, 12], [335, 150, 12], [308, 108, 12], [276, 84, 12], [246, 77, 12]], [231, 78]),
    antenna('antennaR', [[549, 194, 12], [563, 146, 12], [592, 106, 12], [628, 84, 12], [664, 78, 12]], [684, 80]),
  ],
}
