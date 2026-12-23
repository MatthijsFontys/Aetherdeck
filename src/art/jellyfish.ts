import { gradient, nib, patch, radial, shaded, softFilter, type Part, type RigArt } from './rig'

// A window into the night sky: dark in the middle, bright at the rim. The glass catches its
// light at the upper left, like in the concept art, so shadows fall to the lower right.
const INK = { bell: '#443c8a', blue: '#3b5a9c', pink: '#744593', lilac: '#51479a', opal: '#574a9a', bulb: '#8b4b9a', eye: '#1d3f7c', wisp: '#6b9fae' }

export type Point = [number, number]
/** A point on the middle of a tube, with half the width of the tube there. */
export type Bead = [x: number, y: number, r: number]

export const flat = (id: string, y1: number, y2: number, stops: [number, string, number?][]) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y1}" x2="0" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`
export const blur = (id: string, size: number, room = 40) =>
  `<filter id="${id}" x="-${room}%" y="-${room}%" width="${100 + room * 2}%" height="${100 + room * 2}%"><feGaussianBlur stdDeviation="${size}"/></filter>`

const defs = [
  softFilter(9),
  blur('blend', 2.5, 20),
  blur('cloudy', 22, 150),
  blur('dusk', 15),
  // sky
  gradient('rim', [[0, '#a4d8f4'], [0.3, '#e6b4ee'], [0.55, '#a6dff5'], [0.8, '#a9b6f4'], [1, '#f6b2e4']], 'h'),
  flat('night', 170, 480, [[0, '#7257c0'], [0.3, '#40389a'], [0.55, '#2c2c80'], [0.8, '#3b55b4'], [1, '#6490dc']]),
  flat('glass', 90, 385, [[0, '#ffffff'], [0.55, '#f8faff'], [0.72, '#eef4ff', 0.8], [1, '#f4e2ff', 0]]),
  gradient('hem', [[0, '#f0b2e6'], [0.25, '#c9b4f0'], [0.7, '#d9b2ee'], [1, '#ffb0e0']], 'h'),
  // jelly
  gradient('frill', [[0, '#8389d8'], [0.45, '#bdb4ee'], [1, '#f3e2f8']]),
  gradient('pink', [[0, '#7c9ee0'], [0.3, '#a8aeec'], [0.55, '#e6b6ec'], [1, '#f59fdc']]),
  gradient('pinkShade', [[0, '#5f74c4'], [0.3, '#8480d0'], [0.55, '#bd84d2'], [1, '#d071c4']]),
  gradient('blue', [[0, '#6fa9e4'], [0.4, '#9adcf3'], [0.7, '#aac6f6'], [1, '#8cc4f0']]),
  gradient('blueShade', [[0, '#547cc8'], [0.45, '#7497de'], [0.7, '#8b8ede'], [1, '#5f95d6']]),
  gradient('lilac', [[0, '#7a7ccc'], [0.55, '#ab98e2'], [1, '#9cc4e6']]),
  gradient('lilacShade', [[0, '#6260b2'], [0.55, '#8272c6'], [1, '#6f98cc']]),
  gradient('opal', [[0, '#8f9ce4'], [0.3, '#c5a6ea'], [0.5, '#f2b6e6'], [0.75, '#b4c4f2'], [1, '#94cdec']]),
  gradient('opalShade', [[0, '#6c72c8'], [0.3, '#9a7cd2'], [0.5, '#c484d2'], [0.75, '#868fd8'], [1, '#669cd0']]),
  flat('under', 530, 625, [[0, '#3f3fa6', 0.6], [1, '#4a48b0', 0]]),
  // The antennae melt into the bell at the bottom.
  ...[['stalk', '#c4ecfd'], ['stalkShade', '#8fb0ea'], ['stalkInk', INK.blue]].map(([id, color]) => flat(id, 150, 194, [[0, color], [1, color, 0]])),
  radial('bulb', [[0, '#fffce4'], [0.35, '#ffe6e4'], [0.7, '#fbb4e6'], [1, '#e08ade']], 'cx="0.42" cy="0.4" r="0.62"'),
  radial('halo', [[0, '#ffc4ee', 0.95], [0.5, '#ff9fe2', 0.5], [0.75, '#ff9fe2', 0.14], [1, '#ff9fe2', 0]]),
  radial('node', [[0, '#ffe6fa', 0.95], [0.4, '#ff9fe0', 0.6], [0.7, '#ff9fe0', 0.15], [1, '#ff9fe0', 0]]),
  radial('gold', [[0, '#ffe9a0', 0.8], [0.4, '#ffc85a', 0.32], [0.7, '#ffc85a', 0.08], [1, '#ffc85a', 0]]),
  radial('eye', [[0, '#ffffff'], [0.45, '#f2ffff'], [0.75, '#aef4ff'], [1, '#5fd4f8']]),
  gradient('wisp', [[0, '#fbffff'], [1, '#c4e2ec']]),
].join('')

// ---------------------------------------------------------------- tubes

/** A smooth curve pulled along by the beads. It passes near them instead of through them, so it never kinks. */
export function follow(beads: Bead[]): Bead[] {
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
export const beside = (spots: Bead[], across: number, extra = (_: number) => 0) =>
  spots.map(([x, y, r], i): Point => {
    const [p, q] = [spots[Math.max(0, i - 1)], spots[Math.min(spots.length - 1, i + 1)]]
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
    const off = r * across + extra(i / (spots.length - 1))
    return [x - ((q[1] - p[1]) / len) * off, y + ((q[0] - p[0]) / len) * off]
  })

export const run = (points: Point[]) => points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')

/** Outline of a tube with a round tip. The start stays open, because it is always hidden. */
export function tube(beads: Bead[]): string {
  const spots = follow(beads)
  const r = beads[beads.length - 1][2]
  return `M${run(beside(spots, 1))} A${r} ${r} 0 0 0 ${run(beside(spots, -1).reverse())}`
}

/** Pointed stroke of light that follows a tube over part of its length. */
export function sheen(beads: Bead[], from: number, to: number, across: number, width: number, color = '#fff', opacity = 0.8): string {
  const all = follow(beads)
  const spots = all.slice(Math.round(from * all.length), Math.round(to * all.length))
  const swell = (t: number) => Math.sin(Math.PI * t) * width
  return patch(`M${run(beside(spots, across, swell))} L${run(beside(spots, across, (t) => -swell(t)).reverse())}Z`, color, opacity)
}

/** Pointed line that swells with the beads, for the wind. */
const ribbon = (beads: Bead[], color: string) => {
  const spots = follow(beads)
  return `<path d="M${run(beside(spots, 1))} L${run(beside(spots, -1).reverse())}Z" fill="${color}"/>`
}

type Tint = 'pink' | 'blue' | 'lilac' | 'opal'
type Light = [from: number, to: number, across: number, width: number, color?: string, opacity?: number]

/** The lit side is the same tube, moved towards the light. A pale edge all around makes it look like jelly. */
function tentacle(i: number, tint: Tint, beads: Bead[], lights: Light[] = []): Part {
  const d = tube(beads)
  const shift = beads[1][2] * 0.4
  const xs = beads.flatMap(([x, , r]) => [x - r, x + r])
  const ys = beads.flatMap(([, y, r]) => [y - r, y + r])
  const [x, y] = [Math.min(...xs) - 14, Math.min(...ys) - 14]
  return {
    name: `tentacle${i}`,
    box: [x, y, Math.max(...xs) - x + 14, Math.max(...ys) - y + 14],
    pivot: [beads[0][0], 506],
    svg: shaded(d, `url(#${tint}Shade)`, INK[tint], `
      <path d="${d}" fill="url(#${tint})" transform="translate(${-shift} ${-shift * 0.7})" filter="url(#blend)"/>
      <path d="${d}" fill="none" stroke="#eaf4ff" stroke-width="13" opacity=".5" filter="url(#blend)"/>
      ${lights.map((light) => sheen(beads, ...light)).join('')}
      <rect x="0" y="440" width="960" height="185" fill="url(#under)"/>`, 6),
  }
}

export const dot = (x: number, y: number, r: number, opacity = 0.9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${opacity}"/>`
export const glow = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${fill})"/>`

/** Four-pointed star, a little taller than wide. */
export const sparkle = (x: number, y: number, r: number, color = '#fff3c4') =>
  `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 -10 Q.9 -1.6 7.6 0 Q.9 1.6 0 10 Q-.9 1.6 -7.6 0 Q-.9 -1.6 0 -10Z" fill="${color}"/>`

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
      ${glow(bx, by, 58, 'halo')}
      <path d="${d}" fill="url(#stalkShade)"/>
      <clipPath id="${name}"><path d="${d}"/></clipPath>
      <g clip-path="url(#${name})"><path d="${d}" fill="url(#stalk)" transform="translate(-2 -5)" filter="url(#blend)"/></g>
      <path d="${d}" fill="none" stroke="url(#stalkInk)" stroke-width="6"/>
      ${shaded(`M${bx - 28} ${by} a28 28 0 1 0 56 0 a28 28 0 1 0 -56 0Z`, 'url(#bulb)', INK.bulb,
        `${patch(`M${bx - 25} ${by + 11} Q${bx + 13} ${by + 23} ${bx + 22} ${by - 18} L${bx + 38} ${by} L${bx + 10} ${by + 38} L${bx - 28} ${by + 32}Z`, '#d072d6', 0.45)}
         <ellipse cx="${bx - 9}" cy="${by - 10}" rx="9" ry="6" fill="#fff" transform="rotate(-35 ${bx - 9} ${by - 10})"/>`)}`,
  }
}

// ---------------------------------------------------------------- bell and face

/** The bright upper edge, from the left lobe over the dome to the right lobe. */
const DOME =
  'M126 368 C125 322 148 298 176 280 C190 271 198 261 203 244 C217 202 264 163 318 134 C362 106 408 88 456 87 C506 87 548 98 590 121 C656 153 700 204 713 248 C718 266 726 278 742 288 C770 304 784 334 782 372'
/** The scalloped lower edge, back from the right lobe to the left one. */
const HEM = 'C778 430 738 470 684 471 C664 472 646 471 630 466 C604 492 548 492 511 467 C474 496 392 496 348 464 C322 480 286 478 256 462 C232 472 202 466 176 451 C146 434 127 406 126 368Z'
const BELL = DOME + HEM
const SKIRT =
  'M280 440 C246 456 228 488 237 506 C246 526 278 526 300 512 C316 540 352 542 379 521 C400 552 456 552 484 523 C506 548 554 546 579 516 C602 534 648 530 660 508 C670 488 656 456 618 440Z'

// Handpicked, so none of them ends up next to an eye.
const STARS: [number, number, number, number][] = [
  [254, 254, 5, 0.9], [294, 256, 4, 0.8], [464, 133, 6, 0.95], [452, 168, 5, 0.9], [490, 163, 5, 0.85], [428, 192, 5, 0.9], [612, 328, 5, 0.9],
  [598, 385, 4, 0.8], [572, 408, 6, 0.95], [280, 398, 5, 0.85], [383, 423, 4, 0.8], [622, 297, 4, 0.6], [710, 386, 5, 0.9], [707, 416, 4, 0.75],
  [470, 420, 3, 0.6], [246, 356, 3, 0.7], [600, 256, 3.5, 0.7], [640, 420, 3, 0.6], [180, 392, 4, 0.7],
  [330, 268, 3, 0.7], [428, 398, 2.5, 0.6], [520, 268, 3, 0.6], [160, 372, 3, 0.7], [738, 350, 3, 0.7],
]
const NODES: [number, number, number][] = [[337, 222, 10], [414, 280, 9], [502, 215, 9], [559, 248, 8]]

/** Both eyes are the same shape, mirrored around the middle of the face. */
const pair = (d: string) => {
  const one = `
    <path d="${d}" fill="#49b4ff" stroke="#49b4ff" stroke-width="26" stroke-linejoin="round" opacity=".6" filter="url(#soft)"/>
    <path d="${d}" fill="#7fd2ff" stroke="#7fd2ff" stroke-width="16" stroke-linejoin="round" opacity=".7" filter="url(#blend)"/>
    <path d="${d}" fill="url(#eye)" stroke="${INK.eye}" stroke-width="6" stroke-linejoin="round"/>`
  return `${one}<g transform="translate(826 0) scale(-1 1)">${one}</g>`
}

const WIND = '#e2fbf2'

/** Follows the concept art, which was measured on an area of 960 by 992. */
export const jellyfishArt: RigArt = {
  textureScale: 0.6,
  origin: [452, 937],
  defs,
  parts: [
    // The pale light around the bell lifts it off the green meadow.
    { name: 'aura', box: [66, 26, 776, 506], pivot: [452, 290], svg: `<path d="${BELL}" fill="#e6dcff" stroke="#e6dcff" stroke-width="22" opacity=".75" filter="url(#dusk)"/>` },
    { name: 'sparkL', box: [62, 156, 112, 112], pivot: [118, 212], svg: `${glow(118, 212, 54, 'gold')}${sparkle(118, 212, 40, '#ffdf8a')}${sparkle(118, 212, 24)}` },
    { name: 'sparkR', box: [719, 109, 136, 136], pivot: [787, 177], svg: `${glow(787, 177, 66, 'gold')}${sparkle(787, 177, 52, '#ffdf8a')}${sparkle(787, 177, 32, '#fffbe4')}` },
    {
      name: 'swirlL', box: [14, 470, 200, 140], pivot: [110, 540],
      svg: `<g opacity=".85">${ribbon([[62, 512, 1.5], [70, 526, 4], [90, 522, 4.5], [86, 494, 4.5], [54, 484, 5], [28, 510, 5.5], [46, 552, 5.5], [112, 566, 5], [198, 550, 1]], WIND)}
        ${ribbon([[36, 580, 1], [86, 598, 3.5], [146, 589, 1]], WIND)}<ellipse cx="142" cy="520" rx="9" ry="7" fill="${WIND}"/></g>`,
    },
    {
      name: 'swirlR', box: [712, 432, 224, 166], pivot: [830, 520],
      svg: `<g opacity=".85">${ribbon([[872, 486, 1.5], [868, 502, 4], [846, 502, 4.5], [840, 470, 5], [876, 446, 5.5], [922, 470, 5.5], [914, 530, 6], [844, 566, 5.5], [724, 546, 1]], WIND)}
        ${ribbon([[738, 525, 1], [784, 529, 3.5], [832, 524, 1]], WIND)}${ribbon([[802, 584, 1], [830, 588, 3], [860, 584, 1]], WIND)}</g>`,
    },
    {
      name: 'wispL', box: [64, 668, 180, 136], pivot: [120, 740],
      svg: `<g opacity=".9">${shaded('M230 789 C200 785 166 766 149 731 C158 706 140 682 112 681 C86 682 70 706 74 734 C82 776 136 798 230 789Z', 'url(#wisp)', INK.wisp,
        `${patch('M70 726 C90 768 130 786 232 784 L232 800 L70 800Z', '#9fc9da', 0.55)}`, 5)}${ribbon([[150, 732, 1], [130, 744, 2.4], [108, 737, 2.6], [103, 717, 2.6], [118, 704, 2.4], [132, 716, 2], [122, 725, 1]], INK.wisp)}</g>`,
    },
    {
      name: 'wispR', box: [644, 660, 274, 172], pivot: [830, 750],
      svg: `<g opacity=".9">${shaded('M658 819 C712 810 752 788 777 753 C762 718 780 682 814 675 C832 670 848 676 854 686 C884 674 908 696 902 720 C900 732 894 738 886 742 C892 764 878 778 864 778 C862 804 836 822 812 818 C802 816 796 812 792 806 C756 822 706 824 658 819Z', 'url(#wisp)', INK.wisp,
        `${patch('M656 822 C740 812 800 792 826 768 C856 752 880 730 884 690 L920 690 L910 830 L656 836Z', '#9fc9da', 0.5)}`, 5)}${ribbon([[777, 753, 1], [800, 766, 2.4], [826, 758, 2.6], [834, 734, 2.6], [818, 718, 2.4], [802, 728, 2], [812, 740, 1]], INK.wisp)}
        ${shaded('M704 760 q4 -12 14 -10 q12 2 10 12 q-4 10 -14 8 q-10 -2 -10 -10Z', 'url(#wisp)', INK.wisp, '', 4)}</g>`,
    },
    tentacle(0, 'pink', [[296, 462, 14], [294, 530, 14], [268, 576, 15], [216, 606, 15], [192, 646, 15], [193, 688, 13], [211, 717, 10]], [[0.45, 0.85, 0.4, 2.6]]),
    tentacle(1, 'pink', [[606, 462, 14], [612, 536, 14], [636, 577, 15], [690, 601, 15], [727, 627, 14], [741, 662, 13], [734, 692, 9]], [[0.42, 0.72, 0.4, 2.6]]),
    tentacle(2, 'blue', [[334, 462, 16], [330, 560, 16], [332, 630, 16], [330, 690, 15], [310, 730, 13], [276, 744, 9]]),
    tentacle(3, 'lilac', [[384, 462, 21], [378, 555, 20], [366, 612, 20], [388, 662, 17], [414, 698, 13], [424, 738, 8]]),
    tentacle(4, 'blue', [[572, 462, 17], [566, 545, 17], [588, 592, 16], [586, 634, 15], [560, 676, 15], [560, 714, 15], [580, 738, 12], [570, 764, 9]]),
    tentacle(5, 'lilac', [[486, 462, 26], [483, 550, 27], [482, 604, 27], [506, 648, 22], [522, 690, 17], [518, 726, 13], [534, 752, 8]], [[0.36, 0.62, 0.45, 3, '#e6dcfc']]),
    tentacle(6, 'pink', [[358, 462, 21], [350, 548, 20], [322, 610, 22], [320, 648, 22], [348, 684, 20], [384, 718, 18], [394, 768, 15], [376, 804, 10]], [[0.32, 0.6, 0.4, 5, '#fff', 0.85], [0.7, 0.9, 0.35, 2.8]]),
    tentacle(7, 'opal', [[538, 462, 19], [538, 548, 19], [556, 602, 21], [590, 644, 21], [636, 672, 19], [650, 722, 16], [636, 770, 10]], [[0.32, 0.6, 0.35, 5, '#fff', 0.85], [0.72, 0.9, 0.3, 2.6]]),
    tentacle(8, 'blue', [[432, 462, 40], [432, 556, 39], [420, 612, 39], [452, 658, 34], [480, 706, 26], [474, 748, 23], [506, 784, 20], [534, 818, 14], [526, 850, 9]], [[0.2, 0.58, 0.5, 9, '#f0d2fa', 0.85], [0.22, 0.46, 0.66, 3], [0.6, 0.86, 0.4, 3.4]]),
    {
      name: 'skirt',
      box: [222, 430, 454, 126],
      pivot: [447, 480],
      svg: shaded(SKIRT, 'url(#frill)', INK.bell, `
        ${patch('M220 440 H680 V474 C656 486 604 500 566 500 C540 500 520 494 511 484 C474 512 392 512 348 484 C316 496 262 490 220 470Z', '#4d4bae', 0.6, true)}
        ${[[300, 512, 9], [379, 521, 4], [484, 523, -4], [579, 516, -9]].map(([x, y, lean]) => `
          ${patch(`M${x} ${y + 4} C${x - 5} ${y - 16} ${x - 15 + lean} ${y - 30} ${x - 22 + lean} ${y - 46} H${x + 22 + lean} C${x + 15 + lean} ${y - 30} ${x + 5} ${y - 16} ${x} ${y + 4}Z`, '#7c78d0', 0.5)}
          ${nib([x, y], [x + lean * 0.3, y - 14], [x + lean, y - 28], 2.6, INK.bell, 0.85)}`).join('')}
        ${nib([246, 506], [262, 522], [292, 510], 4, '#fff', 0.85)}${nib([316, 522], [340, 538], [368, 522], 4, '#fff', 0.85)}${nib([394, 530], [430, 548], [470, 528], 4, '#fff', 0.85)}${nib([498, 528], [532, 542], [566, 521], 4, '#fff', 0.85)}${nib([592, 517], [624, 528], [650, 506], 4, '#fff', 0.85)}
        ${dot(330, 508, 5)}${dot(424, 519, 5)}${dot(438, 517, 3)}${dot(536, 514, 4)}`, 6),
    },
    {
      name: 'bell',
      box: [116, 76, 678, 424],
      pivot: [450, 480],
      svg: `
        ${shaded(BELL, 'url(#rim)', INK.bell, `
          <path d="M196 392 C170 360 200 322 238 314 C270 262 350 250 408 212 C450 176 520 178 580 206 C632 226 650 274 688 300 C738 326 742 396 696 416 C640 440 560 446 420 452 C300 448 230 436 196 392Z" fill="url(#night)" filter="url(#dusk)"/>
          <ellipse cx="330" cy="236" rx="116" ry="42" fill="#e58be6" opacity=".9" filter="url(#cloudy)" transform="rotate(-30 330 236)"/>
          <ellipse cx="478" cy="256" rx="130" ry="24" fill="#a56ce0" opacity=".6" filter="url(#cloudy)" transform="rotate(-24 478 256)"/>
          <ellipse cx="560" cy="150" rx="86" ry="26" fill="#8ee4f6" opacity=".9" filter="url(#cloudy)" transform="rotate(14 560 150)"/>
          <ellipse cx="664" cy="240" rx="34" ry="44" fill="#74cdf0" opacity=".9" filter="url(#cloudy)" transform="rotate(-24 664 240)"/>
          <ellipse cx="640" cy="380" rx="60" ry="44" fill="#8a4ac8" opacity=".55" filter="url(#cloudy)"/>
          <ellipse cx="160" cy="344" rx="30" ry="44" fill="#7fd6f2" opacity=".9" filter="url(#cloudy)"/>
          <ellipse cx="413" cy="336" rx="150" ry="52" fill="#25246c" opacity=".7" filter="url(#cloudy)"/>
          <path d="M782 372 ${HEM.replace('Z', '')}" fill="none" stroke="url(#hem)" stroke-width="40" opacity=".9" filter="url(#soft)"/>
          <path d="${DOME}" fill="none" stroke="url(#glass)" stroke-width="54" opacity=".45" filter="url(#soft)"/>
          <path d="${DOME}" fill="none" stroke="url(#glass)" stroke-width="32" filter="url(#blend)"/>
          ${patch('M252 452 C276 470 316 474 348 463 C318 462 282 458 252 452Z', '#eadafa', 0.8)}
          ${patch('M356 466 C398 492 466 492 504 468 C464 480 396 480 356 466Z', '#e6dcfc', 0.8)}
          ${patch('M520 470 C556 488 600 486 630 464 C596 474 556 476 520 470Z', '#fbdcf4', 0.8)}
          ${STARS.map((s) => dot(...s)).join('')}
          <path d="M${NODES.map(([x, y]) => `${x} ${y}`).join(' L')}" fill="none" stroke="#ff9fe6" stroke-width="13" opacity=".35" filter="url(#blend)"/>
          <path d="M${NODES.map(([x, y]) => `${x} ${y}`).join(' L')}" fill="none" stroke="#ffeefc" stroke-width="4.5" opacity=".9"/>
          ${NODES.map(([x, y, r]) => glow(x, y, r * 2.8, 'node') + dot(x, y, r, 1)).join('')}
          ${glow(670, 347, 40, 'gold')}${sparkle(670, 347, 33, '#ffd98c')}${sparkle(670, 347, 24, '#fff8dc')}${sparkle(194, 338, 20, '#f4ffe0')}
          <ellipse cx="390" cy="154" rx="44" ry="21" fill="#fff8e2" opacity=".95" filter="url(#blend)" transform="rotate(-34 390 154)"/>
          <ellipse cx="281" cy="204" rx="32" ry="13" fill="#fff8e2" opacity=".9" filter="url(#blend)" transform="rotate(-38 281 204)"/>
          ${patch('M628 200 Q648 204 656 236 Q652 246 645 238 Q640 218 628 200Z', '#fff', 0.9)}`, 6.5)}
        ${nib([256, 462], [240, 454], [232, 436], 4, INK.bell, 0.75)}${nib([630, 466], [646, 456], [652, 438], 4, INK.bell, 0.75)}
        ${nib([348, 464], [344, 454], [334, 446], 3, INK.bell, 0.6)}${nib([511, 467], [516, 456], [526, 449], 3, INK.bell, 0.6)}`,
    },
    { name: 'eyes', parent: 'bell', box: [222, 258, 382, 160], pivot: [413, 338], svg: pair('M260 297 C308 302 344 328 353 378 C322 381 295 372 279 350 C267 334 262 316 260 297Z') },
    {
      name: 'eyesHurt',
      parent: 'bell',
      hidden: true,
      box: [222, 258, 382, 160],
      pivot: [413, 338],
      svg: pair('M246 296 C286 306 326 322 358 344 C330 360 296 374 256 390 C270 370 288 356 308 345 C290 328 268 314 246 296Z'),
    },
    antenna('antennaL', [[341, 196, 10], [335, 162, 10], [314, 120, 10], [288, 88, 10], [250, 74, 9]], [224, 74]),
    antenna('antennaR', [[555, 196, 10], [566, 156, 10], [588, 118, 10], [618, 88, 10], [660, 74, 9]], [688, 74]),
  ],
}
