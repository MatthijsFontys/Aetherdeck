import { beside, follow, run, sparkle, type Bead } from './jellyfish'
import { light, outline } from './mage'
import { nib, patch, radial, shaded, softFilter, type RigArt } from './rig'

// A knight that never hurries. Light comes from the upper right, shadows fall to the lower left.
const INK = { steel: '#333f70', gold: '#744a1c', skin: '#80443a', plume: '#6e1238', wood: '#5b2f2c', moss: '#335c36', petal: '#8a4a5c', eye: '#3a2350', hair: '#66485f' }
const SHADE = { steel: '#5a62ab', gold: '#a8602a', skin: '#c9786c', plume: '#94123f' }

type Point = [number, number]

const n = (v: number) => v.toFixed(1)
const blur = (id: string, size: number) => `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${size}"/></filter>`

const defs = [
  softFilter(9),
  blur('haze', 12),
  light('tail', [0, 660, 0, 480], [[0, '#efae90'], [0.45, '#fad0aa'], [1, '#ffe9cc']]),
  light('sole', [0, 610, 0, 662], [[0, '#c97e70'], [1, '#eaa58a']]),
  light('face', [120, 310, 230, 190], [[0, '#f2b799'], [0.5, '#fddcba'], [1, '#fff0d8']]),
  radial('bulb', [[0, '#fff6e4'], [0.5, '#fddcba'], [1, '#efae92']], 'cx="0.66" cy="0.3" r="0.75"'),
  light('chest', [150, 560, 350, 330], [[0, '#8493d2'], [0.38, '#b4c9ee'], [0.7, '#e2eefd'], [1, '#c3d6f4']]),
  light('helm', [140, 300, 320, 110], [[0, '#8998d6'], [0.4, '#b9cdf0'], [0.75, '#ecf5ff'], [1, '#c6d8f5']]),
  light('gold', [0, 0, 0, 1], [[0, '#ffe998'], [0.5, '#f7c14d'], [1, '#d98a2e']]).replace('gradientUnits="userSpaceOnUse" ', ''),
  radial('boss', [[0, '#fff6c4'], [0.4, '#ffd564'], [1, '#de8f30']], 'cx="0.68" cy="0.28" r="0.8"'),
  light('plume', [300, 160, 480, 10], [[0, '#b5164a'], [0.5, '#e62f50'], [1, '#ff6f5e']]),
  light('cloth', [140, 600, 380, 520], [[0, '#b5164a'], [0.5, '#dc2c4c'], [1, '#f4504f']]),
  light('shaft', [0, -16, 0, 16], [[0, '#fffaf0'], [0.5, '#f6e2cc'], [1, '#cda396']]),
  radial('iris', [[0, '#7fe3ff'], [0.6, '#2f8fe0'], [1, '#2a4fae']], 'cx="0.5" cy="0.7" r="0.6"'),
  radial('moss', [[0, '#c3dc5e'], [0.5, '#93c04a'], [1, '#6d9f42']], 'cx="0.75" cy="0.15" r="1"'),
].join('')

// ---------------------------------------------------------------- shell

// The shell is one tube that winds clockwise from the lip at the bottom to the boss in the middle.
const HUB: Point = [520, 330]
const LIP = { angle: 115, radius: 285, /** How much is left of the radius after one turn. */ shrink: 0.56 }
const PLATES = [0, 38, 80, 124, 170, 218, 266, 314, 362, 422, 484, 548, 614, 680, 750, 830, 910]
const BOSS = 985

const rad = (deg: number) => (deg * Math.PI) / 180
const reach = (turn: number) => LIP.radius * LIP.shrink ** (turn / 360)
const facing = (turn: number): Point => [Math.cos(rad(LIP.angle + turn)), Math.sin(rad(LIP.angle + turn))]

/** A spot on the tube: `turn` in degrees from the lip, `across` from 0 (inner side) to 1 (outer side). */
function spot(turn: number, across: number, swell = 0): Point {
  const [out, inner] = [reach(turn) * (1 + swell), reach(turn + 360) * 0.96]
  const r = inner + (out - inner) * across
  const [x, y] = facing(turn)
  return [HUB[0] + x * r, HUB[1] + y * r]
}

const span = (from: number, to: number, steps = 20) => Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps)
const line = (points: Point[]) => points.map((p) => `${n(p[0])} ${n(p[1])}`).join('L')
/** Plates have a round front edge, like the scales of an armadillo. */
const bow = (across: number) => 9 * Math.sin(Math.PI * across)

/** Part of the tube between two turns. Both ends follow the round edge of a plate. */
const area = (from: number, to: number, low = 0, high = 1, swell = (_: number) => 0) =>
  `M${line([
    ...span(low, high).map((v) => spot(from - bow(v), v)),
    ...span(from, to).map((t) => spot(t, high, swell((t - from) / (to - from)))),
    ...span(high, low).map((v) => spot(to - bow(v), v)),
    ...span(to, from).map((t) => spot(t, low)),
  ])}Z`

/** Stroke of light along the tube, pointed at both ends. */
const gleam = (from: number, to: number, across: number, width: number, opacity: number) => {
  const edge = (side: number) => span(from, to).map((t) => spot(t, across + side * width * Math.sin((Math.PI * (t - from)) / (to - from))))
  return `<path d="M${line([...edge(1), ...edge(-1).reverse()])}Z" fill="#fff" opacity="${opacity}"/>`
}

const STEEL = [[104, 116, 190], [146, 164, 218], [190, 208, 241], [226, 238, 253], [250, 253, 255]]
const steel = (lum: number) => {
  const at = Math.max(0, Math.min(3.999, lum * 4))
  const i = Math.floor(at)
  return `rgb(${STEEL[i].map((c, k) => Math.round(c + (STEEL[i + 1][k] - c) * (at - i))).join(',')})`
}

const rivet = (x: number, y: number, r: number) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="url(#boss)" stroke="${INK.gold}" stroke-width="${n(r * 0.45)}"/>`

function plate(i: number): string {
  const from = PLATES[i]
  const to = PLATES[i + 1] ?? BOSS
  const mid = (from + to) / 2
  const [x, y] = facing(mid)
  const lit = x * 0.6 - y * 0.8
  const size = reach(mid) / LIP.radius
  const [a, b] = [spot(mid, 0), spot(mid, 1)]
  const stops = [0, 0.18, 0.42, 0.68, 1].map((v) => {
    const tilt = v * 2 - 1
    return `<stop offset="${v}" stop-color="${steel(0.62 + 0.4 * tilt * lit - 0.14 * tilt * tilt)}"/>`
  })
  const trim = ((i ? 15 : 26) * (0.45 + 0.55 * size) * 57) / (reach(mid) * 0.8)
  const dark = lit < 0 ? [0.72 + 0.12 * (1 + lit), 1] : [0, 0.28 - 0.1 * (1 - lit)]
  return `<linearGradient id="p${i}" gradientUnits="userSpaceOnUse" x1="${n(a[0])}" y1="${n(a[1])}" x2="${n(b[0])}" y2="${n(b[1])}">${stops.join('')}</linearGradient>
    ${shaded(area(from, to + 14, 0, 1, (u) => 0.035 * Math.sin(Math.PI * Math.min(1, u * 1.15))), `url(#p${i})`, INK.steel, `
      ${patch(area(from, to + 14, dark[0], dark[1], () => 0.1), SHADE.steel, 0.38)}
      ${patch(area(to - 9, to + 14, 0, 1, () => 0.1), SHADE.steel, 0.45)}
      ${gleam(from + trim + 5, to - 9, 0.5 + 0.24 * lit, 0.055, 0.85)}
      <path d="${area(from - 2, from + trim, 0, 1, () => 0.1)}" fill="url(#gold)" stroke="${INK.gold}" stroke-width="4"/>
      ${patch(area(from - 2, from + trim, dark[0], dark[1], () => 0.1), SHADE.gold, 0.4)}`, 5.5)}
    ${i > 0 && i < 9 ? [0.24, 0.78].map((v) => rivet(...spot(from + trim + 7 - bow(v), v), 7)).join('') : ''}`
}

/** Bubble around the shell. */
const GLASS = 'M242 320 C242 186 350 78 492 78 C634 78 744 184 744 318 C744 452 634 556 492 556 C350 556 242 454 242 320Z'

const COIL = `M${line(span(0, 360, 60).map((t) => spot(t, 1)))}Z`

const BOSS_SHAPE = `M${line(span(BOSS - 8, BOSS + 352, 40).map((t) => {
  const [x, y] = facing(t)
  const r = reach(BOSS) * 0.9
  return [HUB[0] + x * r, HUB[1] + y * r]
}))}Z`

// ---------------------------------------------------------------- plants

/** Closed shape with a lump between every two points, which run clockwise. */
function lumps(points: string): string {
  const spots = points.split(' ').map((p) => p.split(',').map(Number) as Point)
  return `M${spots[0].join(' ')}${spots.map(([x, y], i) => {
    const [nx, ny] = spots[(i + 1) % spots.length]
    const [dx, dy] = [nx - x, ny - y]
    const rise = Math.min(0.5, 15 / Math.hypot(dx, dy))
    const out = (t: number) => `${n(x + dx * t + dy * rise)} ${n(y + dy * t - dx * rise)}`
    return `C${out(0.1)} ${out(0.9)} ${nx} ${ny}`
  }).join('')}Z`
}

function moss(points: string, tufts: Point[]): string {
  const d = lumps(points)
  return `${shaded(d, '#5b8d3f', INK.moss, `<path d="${d}" fill="url(#moss)" transform="translate(4 -8)"/>
    ${tufts.map(([x, y], i) => `<path d="M${x - 8} ${y + 2} Q${x} ${y - 8} ${x + 8} ${y + 1} Q${x} ${y - 2} ${x - 8} ${y + 2}Z" fill="${i % 3 === 1 ? '#4f8340' : '#e2f090'}" opacity=".8"/>`).join('')}`, 5)}`
}

const flower = (x: number, y: number, r: number, color: string, shade: string) =>
  `<g transform="translate(${x} ${y}) scale(${r / 10})"><g fill="${color}" stroke="${INK.petal}" stroke-width="${32 / r}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-7" rx="5.2" ry="6" transform="rotate(${a + 10})"/>`).join('')}</g>
  <g fill="${shade}" opacity=".7">${[144, 216].map((a) => `<ellipse cx="0" cy="-6" rx="3" ry="4" transform="rotate(${a + 10})"/>`).join('')}</g><circle r="3.6" fill="#ffd25e" stroke="#a8702c" stroke-width="${24 / r}"/></g>`

const MOSS = '560,134 574,112 604,104 636,118 664,140 688,170 704,204 700,226 684,220 672,200 656,206 642,190 622,186 612,166 592,164 580,146'

// ---------------------------------------------------------------- knight

/** Gold edge on a plate of armour. */
const trim = (d: string, w = 11) =>
  `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="${INK.gold}" stroke-width="${w + 7}"/><path d="${d}" stroke="#efb246" stroke-width="${w}"/><path d="${d}" stroke="#fff0b0" stroke-width="${w * 0.32}" transform="translate(1.5 -2)"/></g>`

/** Ostrich feather along a line of beads: soft barbs on both sides that all sweep towards the tip. */
function feather(beads: Bead[], barbs: number, fill: string): string {
  const spots = follow(beads)
  const last = spots.length - 1
  const at = (t: number, across: number) => {
    const i = Math.min(last, Math.round(t * last))
    return beside(spots.slice(Math.max(0, i - 1), i + 2), across)[i ? 1 : 0].map(n).join(' ')
  }
  const steps = Array.from({ length: barbs }, (_, i) => i / barbs)
  const tip = (t: number, side: number) => at(t + 1.25 / barbs, side * 1.06)
  const curve = (t: number, side: number) => at(t + 0.55 / barbs, side * 1.28)
  const there = steps.map((t) => `L${at(t, 0.74)} Q${curve(t, 1)} ${tip(t, 1)}`).join('')
  const back = [...steps].reverse().map((t) => `L${tip(t, -1)} Q${curve(t, -1)} ${at(t, -0.74)}`).join('')
  const veins = steps.slice(1).flatMap((t, i) => [1, -1].map((side) => {
    const [from, to] = [at(t, side * 0.12), at(t + 0.9 / barbs, side * 0.8)].map((p) => p.split(' ').map(Number) as Point)
    const bend = at(t + 0.6 / barbs, side * 0.4).split(' ').map(Number) as Point
    return nib(from, bend, to, i % 2 ? 2.5 : 3.5, side > 0 ? SHADE.plume : '#ffb09a', side > 0 ? 0.6 : 0.55)
  }))
  const shadow = `M${run(beside(spots, 1.6))} L${run(beside(spots, 0.25).reverse())}Z`
  return shaded(`M${at(0, 0)}${there} L${at(1, 0)}${back}Z`, fill, INK.plume, `${patch(shadow, SHADE.plume, 0.45)}${veins.join('')}
    <path d="M${run(beside(spots, 0.07))} L${run(beside(spots, -0.07).reverse())}Z" fill="#ffd9c4" opacity=".85"/>`, 4.8)
}

const BACK = 'M74 650 C54 640 62 626 88 616 C132 600 158 576 170 530 C178 470 200 420 300 410 C360 450 420 462 520 462 C610 462 664 474 694 512 C726 562 768 604 830 624 C846 632 842 646 822 646'
/** Wavy edge where the back of the snail ends and the frill of its foot begins. */
const RIM = 'C790 652 770 638 736 642 C700 647 690 636 650 639 C606 643 590 634 548 638 C500 643 480 635 440 640 C396 645 376 636 336 641 C290 647 276 638 236 643 C196 648 180 640 144 646 C120 650 96 656 74 650'
const BODY = `${BACK} ${RIM}Z`
const SOLE = 'M84 630 L820 630 C818 648 806 656 790 656 C772 664 746 668 726 658 C700 672 664 672 640 660 C618 668 592 670 574 659 C540 674 500 673 470 660 C446 670 420 670 398 660 C370 673 328 673 302 661 C280 670 254 670 236 660 C206 672 172 672 150 661 C132 668 108 668 96 658 C86 652 82 642 84 630Z'
const FOLDS = [726, 640, 574, 470, 398, 302, 236, 150]

const FACE = outline('160,196 124,216 108,246 112,284 134,312 180,326 280,320 300,240 270,180 200,172')
const OPENING = 'M106 206 L148 204 C166 206 206 218 222 234 C222 256 226 290 276 320'
const HELM = `${OPENING} C304 332 344 332 374 316 C354 286 342 256 340 214 C338 148 304 106 250 104 C190 104 158 134 132 172Z`
const VISOR = 'M106 206 L148 204 C166 206 206 218 222 234 C236 250 262 246 268 226 C272 206 256 194 236 190 C200 174 164 168 130 174Z'
const CREST: Bead[] = [[322, 160, 12], [330, 104, 26], [358, 46, 40], [414, 12, 46], [474, 26, 42], [510, 76, 30], [512, 130, 8]]
const CREST_BACK: Bead[] = [[326, 164, 10], [350, 118, 24], [398, 76, 36], [456, 86, 34], [484, 138, 6]]

type Eye = [x: number, y: number, r: number, rootX: number, rootY: number, w: number]
const FAR: Eye = [146, 14, 34, 178, 130, 13]
const NEAR: Eye = [248, 6, 40, 240, 116, 15]

const stalk = ([x, y, r, rx, ry, w]: Eye) => {
  const tilt = rx < 200 ? -32 : -4
  const hole = `<ellipse cx="${rx}" cy="${ry}" rx="${w + 11}" ry="11" transform="rotate(${tilt} ${rx} ${ry})"`
  return `${hole} fill="${INK.steel}" stroke="${INK.gold}" stroke-width="14"/>${hole} fill="none" stroke="#efb246" stroke-width="6"/>
    ${shaded(`M${rx - w} ${ry + 6} C${rx - w} ${ry - 40} ${x - w * 0.7} ${y + 70} ${x - w * 0.8} ${y + r * 0.6} L${x + w * 0.8} ${y + r * 0.6} C${x + w * 0.9} ${y + 70} ${rx + w} ${ry - 40} ${rx + w} ${ry + 4} Q${rx} ${ry + 14} ${rx - w} ${ry + 6}Z`, '#fde0c0', INK.skin,
      `${patch(`M${rx - w - 4} ${ry + 14} C${rx - w - 4} ${ry - 40} ${x - w} ${y + 70} ${x - w} ${y} L${x - w * 0.1} ${y} C${x} ${y + 70} ${rx - w * 0.3} ${ry - 40} ${rx - w * 0.2} ${ry + 14}Z`, SHADE.skin, 0.5)}
       ${patch(`M${x - 40} ${y} H${x + 40} V${y + r + 16} H${x - 40}Z`, SHADE.skin, 0.45)}`, 5.5)}
    ${shaded(`M${x - r} ${y} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0Z`, 'url(#bulb)', INK.skin,
      `${patch(`M${x - r} ${y - r} C${x - r * 0.5} ${y + r * 0.5} ${x} ${y + r * 0.8} ${x + r} ${y + r * 0.7} V${y + r} H${x - r}Z`, SHADE.skin, 0.35)}
       ${nib([x + r * 0.2, y - r * 0.78], [x + r * 0.62, y - r * 0.66], [x + r * 0.78, y - r * 0.2], 3.5, '#fff', 0.8)}`, 5.5)}`
}

const eye = (d: string, lid: [Point, Point, Point], [ix, iy, r]: number[]) => `
  ${shaded(d, '#fffdf8', INK.eye, `<circle cx="${ix}" cy="${iy}" r="${r}" fill="url(#iris)" stroke="${INK.eye}" stroke-width="4"/>
    <ellipse cx="${ix - 1}" cy="${iy + 1}" rx="${r * 0.42}" ry="${r * 0.56}" fill="${INK.eye}"/>
    ${nib(lid[0], [lid[1][0], lid[1][1] + 7], lid[2], 9, '#7f6fa8', 0.45)}
    <circle cx="${ix + r * 0.42}" cy="${iy - r * 0.3}" r="${r * 0.26}" fill="#fff"/>`, 4)}
  ${nib(...lid, 6, INK.eye)}`

export const snailArt: RigArt = {
  textureScale: 0.45,
  origin: [450, 664],
  defs,
  parts: [
    {
      name: 'foot', box: [70, 614, 766, 72], pivot: [440, 660],
      svg: shaded(SOLE, 'url(#sole)', INK.skin, `
        ${patch('M60 620 H840 V640 C600 654 300 646 60 660Z', '#b3655a', 0.5)}
        ${FOLDS.map((x) => nib([x, 662], [x + 7, 652], [x + 5, 636], 3.5, INK.skin, 0.75)).join('')}`, 6),
    },
    {
      name: 'body', box: [46, 396, 810, 272], pivot: [440, 660],
      svg: `<clipPath id="slug"><path d="${BODY}"/></clipPath><path d="${BODY}" fill="url(#tail)"/><g clip-path="url(#slug)">
          ${patch('M120 560 C160 616 330 622 430 590 C490 568 510 550 570 551 C640 554 690 540 724 548 L740 420 L120 400Z', SHADE.skin, 0.5)}
          ${patch('M40 640 C240 616 600 618 860 640 L860 680 L40 680Z', SHADE.skin, 0.5, true)}
          ${nib([712, 552], [750, 596], [806, 624], 4, '#fffaf0', 0.8)}
          ${[[600, 592, 9], [636, 604, 6], [664, 580, 8], [560, 606, 5], [706, 606, 6]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.4}" ry="${r}" fill="${SHADE.skin}" opacity=".4"/>`).join('')}
        </g>
        <path d="M822 646 ${RIM}" fill="none" stroke="${INK.skin}" stroke-width="4"/>
        <path d="${BACK}" fill="none" stroke="${INK.skin}" stroke-width="6" stroke-linecap="round"/>`,
    },
    {
      name: 'shell', parent: 'body', box: [230, 76, 510, 540], pivot: [490, 540],
      svg: `${PLATES.map((_, i) => plate(i)).join('')}
        <clipPath id="coil"><path d="${COIL}"/></clipPath><g clip-path="url(#coil)">${patch('M200 60 L330 60 C356 180 330 260 372 320 C400 400 372 470 410 620 L200 620Z', '#3c3f8c', 0.6, true)}</g>
        ${shaded(BOSS_SHAPE, 'url(#boss)', INK.gold, `
          ${patch('M440 320 C480 370 540 390 600 360 V420 H440Z', SHADE.gold, 0.4)}
          <circle cx="522" cy="328" r="27" fill="url(#boss)" stroke="${SHADE.gold}" stroke-width="5"/>
          ${nib([536, 286], [562, 300], [566, 332], 4, '#fff', 0.85)}${nib([526, 308], [540, 312], [542, 326], 4, '#fff', 0.8)}`, 5.5)}
        <path d="${lumps(MOSS)}" fill="${SHADE.steel}" opacity=".45" transform="translate(-6 11)"/>
        ${moss(MOSS, [[592, 122], [616, 142], [588, 142], [650, 162], [676, 172], [662, 188], [688, 202], [628, 164]])}
        ${flower(648, 128, 17, '#ffffff', '#c9d2ea')}`,
    },
    {
      name: 'ward', parent: 'shell', hidden: true, box: [200, 40, 590, 600], pivot: [500, 330],
      svg: `<clipPath id="glass"><path d="${GLASS}"/></clipPath>
        <path d="${GLASS}" fill="none" stroke="#7fdcff" stroke-width="26" opacity=".75" filter="url(#haze)"/>
        <g clip-path="url(#glass)"><path d="${GLASS}" fill="#a9ecff" opacity=".22"/><path d="${GLASS}" fill="none" stroke="#c4f4ff" stroke-width="44" opacity=".75" filter="url(#haze)"/>
          <path d="M470 20 L560 20 L330 640 L240 640Z M590 20 L616 20 L386 640 L360 640Z" fill="#fff" opacity=".38"/></g>
        <path d="${GLASS}" fill="none" stroke="#f2fdff" stroke-width="6"/>
        ${sparkle(706, 150, 30, '#fff')}${sparkle(300, 190, 22, '#fff')}${sparkle(660, 470, 18, '#fff')}`,
    },
    {
      name: 'neck', parent: 'body', box: [116, 280, 300, 340], pivot: [270, 570],
      svg: `
        ${shaded(outline('158,510! 146,550 128,586! 160,594 178,590 204,606 236,602 262,612 296,603 324,604 346,590 374,586 394,566! 380,532 362,500!'), 'url(#cloth)', INK.plume, `
          ${patch('M110 510 L186 520 C180 550 186 590 200 620 L110 620Z', SHADE.plume, 0.5)}${patch('M110 500 H400 V528 Q270 582 110 546Z', SHADE.plume, 0.55)}
          ${nib([194, 542], [184, 576], [180, 592], 5, INK.plume, 0.6)}${nib([248, 550], [242, 584], [238, 602], 5, INK.plume, 0.6)}${nib([306, 546], [320, 580], [326, 602], 5, INK.plume, 0.6)}${nib([344, 532], [362, 564], [374, 584], 4, INK.plume, 0.6)}
          ${trim('M128 583 C146 594 168 588 178 587 C186 594 196 603 206 603 C218 604 226 599 236 599 C246 602 252 609 264 609 C276 608 286 600 296 600 C308 602 316 602 324 601 C334 597 338 588 348 587 C362 586 384 576 394 563', 8)}`, 6)}
        ${shaded(outline('166,486! 150,526! 200,544 262,550 326,540 374,512! 356,480!'), 'url(#chest)', INK.steel, `${patch('M120 480 L192 490 C188 520 194 550 208 580 L120 580Z', SHADE.steel, 0.4)}${patch('M120 480 H390 V508 Q270 552 120 524Z', SHADE.steel, 0.4)}${trim('M150 524 C200 550 320 550 374 510', 10)}`, 6)}
        ${shaded(outline('198,336! 158,374 136,426 142,474 168,510! 262,528 356,502! 370,456 362,396 332,336! 262,356'), 'url(#chest)', INK.steel, `
          ${patch('M218 330 C184 390 180 460 214 540 L110 540 V330Z', SHADE.steel, 0.38)}
          ${patch('M140 330 H360 V364 Q260 392 160 372Z', SHADE.steel, 0.35)}
          ${nib([219, 368], [184, 430], [213, 520], 4, '#fff', 0.9)}
          <g transform="translate(262 447) rotate(16)">${patch('M-110 14 H100 V38 H-110Z', SHADE.steel, 0.35)}</g>
          ${trim('M168 508 C210 526 310 528 356 500', 10)}`, 6)}
        ${shaded(outline('286,424! 276,384 290,348 326,332 364,350 386,390 388,430! 338,446!'), 'url(#chest)', INK.steel, `
          ${patch('M270 330 L300 340 C290 372 296 410 316 450 L260 450Z', SHADE.steel, 0.4)}${nib([344, 354], [370, 376], [372, 408], 5, '#fff', 0.9)}
          ${trim('M286 420 C318 440 356 442 388 428', 10)}`, 6)}
        ${shaded(outline('196,300! 184,346! 262,370 346,344! 336,300!'), 'url(#chest)', INK.steel, `${patch('M170 290 H350 V330 Q260 350 170 330Z', SHADE.steel, 0.5)}${trim('M186 344 Q262 368 344 342', 9)}`, 6)}`,
    },
    {
      name: 'lance', parent: 'neck', box: [-130, 290, 520, 260], pivot: [262, 447],
      svg: `<g transform="translate(262 447) rotate(16)">
        ${shaded('M-300 -10 L96 -18 L96 18 L-300 10Z', 'url(#shaft)', INK.wood, [-280, -240, -200, -160, 30, 70].map((x) => `<path d="M${x} -20 L${x + 18} -20 L${x + 2} 20 L${x - 16} 20Z" fill="#dc2f4c"/>`).join('') + patch('M-300 3 L100 5 V24 H-300Z', SHADE.plume, 0.3), 5.5)}
        ${shaded('M-378 0 L-312 -24 L-292 0 L-312 24Z', '#e6f0ff', INK.steel, patch('M-380 0 H-280 V26 H-380Z', SHADE.steel, 0.55), 5.5)}
        ${shaded('M-302 -15 H-284 V15 H-302Z', 'url(#gold)', INK.gold, '', 5)}
        ${shaded('M92 -23 H106 Q120 0 106 23 H92Z', 'url(#gold)', INK.gold, '', 5)}
        ${shaded('M-150 -17 C-122 -20 -100 -38 -86 -62 Q-54 0 -86 62 C-100 38 -122 20 -150 17 Q-144 0 -150 -17Z', 'url(#gold)', INK.gold, `
          ${patch('M-160 6 C-120 10 -96 14 -60 14 V70 H-160Z', SHADE.gold, 0.5)}${nib([-128, -12], [-104, -22], [-88, -44], 4, '#fff', 0.85)}`, 6)}
      </g>`,
    },
    {
      name: 'clasp', parent: 'neck', box: [210, 380, 110, 140], pivot: [262, 447],
      svg: `<g transform="translate(262 447) rotate(16)">${shaded('M-17 -38 Q0 -46 17 -38 V38 Q0 46 -17 38Z', 'url(#gold)', INK.gold, `${patch('M-20 16 H20 V50 H-20Z', SHADE.gold, 0.45)}${nib([8, -22], [12, 0], [8, 16], 3, '#fff', 0.7)}`, 5.5)}${rivet(0, -29, 6)}${rivet(0, 29, 6)}</g>`,
    },
    {
      name: 'head', parent: 'neck', box: [66, 84, 340, 270], pivot: [266, 314],
      svg: `
        ${shaded(FACE, 'url(#face)', INK.skin, `${patch('M90 190 H290 V330 H240 C226 280 224 250 216 238 C180 220 150 218 96 226Z', SHADE.skin, 0.55)}
          ${patch('M100 292 C140 304 180 304 250 296 V340 H100Z', SHADE.skin, 0.35)}
          ${nib([134, 306], [150, 299], [172, 308], 3.5, INK.skin)}${nib([118, 238], [126, 222], [144, 216], 3.5, '#fff', 0.7)}`, 6)}
        ${shaded(HELM, 'url(#helm)', INK.steel, `
          ${patch('M90 230 C150 90 180 120 240 104 C196 124 180 160 178 200 L90 230Z', SHADE.steel, 0.32)}
          ${patch('M200 240 L250 240 C258 262 262 300 290 340 L200 340Z', SHADE.steel, 0.3)}
          ${patch('M230 330 C260 292 330 284 400 296 V340 H230Z', SHADE.steel, 0.38)}
          ${nib([262, 296], [312, 272], [349, 276], 3.5, INK.steel, 0.8)}${nib([254, 272], [300, 252], [342, 250], 3.5, INK.steel, 0.8)}
          ${nib([298, 150], [324, 180], [324, 226], 7, '#fff', 0.9)}`, 6)}
        ${shaded(VISOR, 'url(#helm)', INK.steel, `${patch('M90 210 L150 190 C190 196 220 212 240 232 L262 250 H90Z', SHADE.steel, 0.35)}
          ${nib([146, 179], [200, 180], [244, 200], 3, '#fff', 0.9)}`, 5)}
        ${trim(`${OPENING} C304 332 344 332 372 317`)}${rivet(246, 221, 10)}
        ${shaded('M146 245 C132 239 120 247 111 257 C101 267 90 260 86 238 C73 262 80 287 102 290 C126 292 142 272 146 245Z', '#f3e6ea', INK.hair, `${patch('M70 268 C100 282 124 276 146 250 V300 H70Z', '#b79dc4', 0.6)}`, 5)}
        ${shaded('M142 245 C158 237 176 246 188 258 C202 270 216 262 220 238 C234 262 226 292 198 296 C172 299 148 276 142 245Z', '#fffaf4', INK.hair, `${patch('M142 250 C160 278 196 290 230 266 V304 H142Z', '#b79dc4', 0.5)}${nib([152, 250], [174, 256], [192, 276], 2.5, '#a88ab8', 0.8)}`, 5)}`,
    },
    {
      name: 'plume', parent: 'head', box: [280, -60, 300, 250], pivot: [322, 156],
      svg: `${feather(CREST_BACK, 6, '#b81c4a')}${feather(CREST, 10, 'url(#plume)')}
        ${shaded('M298 160 Q306 138 322 132 Q338 138 344 158 Q322 176 298 160Z', 'url(#gold)', INK.gold, '', 5.5)}`,
    },
    {
      name: 'eyeStalks', parent: 'head', box: [96, -50, 210, 210], pivot: [208, 124],
      svg: stalk(FAR) + stalk(NEAR),
    },
    {
      name: 'eyes', parent: 'eyeStalks', box: [96, -50, 210, 120], pivot: [200, 14],
      svg: eye('M116 2 Q146 4 175 12 Q176 34 158 41 Q142 46 128 36 Q115 22 116 2Z', [[111, 0], [146, 2], [180, 14]], [138, 20, 14])
        + eye('M212 10 Q248 -2 284 -8 Q288 20 270 34 Q250 44 230 35 Q213 26 212 10Z', [[207, 12], [246, -4], [288, -11]], [238, 14, 17]),
    },
    {
      name: 'eyesHurt', parent: 'eyeStalks', hidden: true, box: [96, -50, 210, 120], pivot: [200, 14],
      svg: `<g fill="none" stroke="${INK.eye}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M124 0 L164 16 L128 32"/><path d="M274 -10 L228 10 L272 30"/></g>`,
    },
  ],
}
