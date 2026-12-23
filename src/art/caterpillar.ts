import { beside, blur, dot, follow, run, sheen, tube, type Bead, type Point } from './jellyfish'
import { light, outline } from './mage'
import { nib, patch, radial, shaded, softFilter, type Part, type RigArt } from './rig'

// One animal in two forms. What the butterfly inherits: lilac that turns turquoise, golden spots,
// the eye spots, the golden mark on the forehead, the thorns, the fang and the golden tail.
// Light comes from the upper right, shadows fall to the lower left.
const INK = { lilac: '#35246e', wing: '#291a62', gold: '#7a4412', leaf: '#2c5626', ruff: '#6a5a9c', eye: '#2a1248', limb: '#22174f' }
const SHADE = { lilac: '#5a35b4', teal: '#2b7fa8', gold: '#cf6f1e', ruff: '#a08fd8', leaf: '#3f8a34' }

/** Gradient that fits itself to the shape, from the upper right to the lower left. */
const fit = (id: string, stops: [number, string][]) =>
  `<linearGradient id="${id}" x1=".72" y1="0" x2=".3" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`

const shared = [
  softFilter(9),
  fit('lilac', [[0, '#dcbcff'], [0.45, '#b088f2'], [1, '#8a62dc']]),
  fit('teal', [[0, '#a6f7e6'], [0.5, '#5fdcd8'], [1, '#3fa8cc']]),
  fit('gold', [[0, '#fff0a0'], [0.5, '#ffc640'], [1, '#ec9426']]),
  fit('ruff', [[0, '#ffffff'], [0.5, '#f3eaff'], [1, '#cdbcf2']]),
  fit('limb', [[0, '#6f55c4'], [1, '#3b2a86']]),
  fit('night', [[0, '#5a3cb8'], [1, '#35237e']]),
  radial('iris', [[0, '#fffbd8'], [0.5, '#ffdc52'], [1, '#ff9a24']], 'cx="0.4" cy="0.7" r="0.7"'),
  radial('spotIris', [[0, '#e8fff6'], [0.45, '#5ff0dc'], [1, '#1f8fc0']], 'cx="0.4" cy="0.7" r="0.75"'),
].join('')

// ---------------------------------------------------------------- what both forms share

/** The spot that looks at you: gold around the night, with a slit pupil that watches the hero. */
const eyeSpot = (x: number, y: number, r: number, tilt = 0, squash = 1) => `
  <g transform="translate(${x} ${y}) rotate(${tilt}) scale(${squash} 1)">
    <circle r="${r}" fill="url(#gold)" stroke="${INK.wing}" stroke-width="${r * 0.12}"/>
    <circle r="${r * 0.74}" fill="${INK.wing}"/>
    <circle cx="${-r * 0.06}" cy="${r * 0.04}" r="${r * 0.52}" fill="url(#spotIris)"/>
    <ellipse cx="${-r * 0.16}" cy="${r * 0.05}" rx="${r * 0.14}" ry="${r * 0.42}" fill="${INK.wing}"/>
    <circle cx="${r * 0.16}" cy="${-r * 0.2}" r="${r * 0.13}" fill="#fff"/>
  </g>`

/** The same spot wide awake: a slanted eye with a sharp corner on the side of the body. */
const glare = (x: number, y: number, r: number, side: number) => `
  <g transform="translate(${x} ${y}) scale(${(side * r) / 100} ${r / 100})">
    <path d="M-150 50 C-100 -62 0 -112 88 -92 C120 -86 160 -100 186 -132 C184 -60 158 104 0 108 C-70 110 -120 86 -150 50Z" fill="url(#gold)" stroke="${INK.wing}" stroke-width="12"/>
    <path d="M-112 46 C-70 -28 20 -62 128 -66 C124 20 80 82 0 84 C-54 84 -90 70 -112 46Z" fill="${INK.wing}"/>
    <path d="M-66 34 C-34 -14 20 -36 76 -40 C82 20 52 70 0 70 C-32 70 -54 54 -66 34Z" fill="url(#spotIris)"/>
    <path d="M${side > 0 ? -14 : 24} -24 C${side > 0 ? 6 : 44} 6 ${side > 0 ? 4 : 42} 44 ${side > 0 ? -10 : 28} 68 C${side > 0 ? -30 : 8} 44 ${side > 0 ? -32 : 6} 4 ${side > 0 ? -14 : 24} -24Z" fill="${INK.wing}"/>
    <circle cx="${side > 0 ? 30 : -14}" cy="-6" r="12" fill="#fff"/>
  </g>`

const spot = (x: number, y: number, r: number) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#gold)" stroke="${INK.gold}" stroke-width="3.5"/>${dot(x + r * 0.3, y - r * 0.35, r * 0.22)}`

/** Golden thorn with a dark and a bright facet, like the edge of a sword. */
function blade(from: Point, to: Point, w: number, bow: number): string {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  const len = Math.hypot(dx, dy)
  const at = (t: number, off: number) => `${(from[0] + dx * t - (dy / len) * off).toFixed(1)},${(from[1] + dy * t + (dx / len) * off).toFixed(1)}`
  const ridge = [at(0, 0), at(0.35, bow * 0.8), at(0.7, bow * 0.7), at(1, 0)]
  return shaded(outline(`${at(0, w)}! ${at(0.35, bow + w * 0.85)} ${at(0.7, bow * 0.8 + w * 0.42)} ${at(1, 0)}! ${at(0.7, bow * 0.6 - w * 0.42)} ${at(0.35, bow * 0.7 - w * 0.85)} ${at(0, -w)}!`), 'url(#gold)', INK.gold,
    patch(`M${ridge[0]} Q${ridge[1]} ${ridge[2]} L${ridge[3]} L${at(1.1, w * 3 * Math.sign(bow || 1))} L${at(-0.2, w * 3 * Math.sign(bow || 1))}Z`, SHADE.gold, 0.36), 5)
}

const gem = (x: number, y: number, w: number, h: number) =>
  shaded(`M${x} ${y - h} Q${x + w * 0.35} ${y - h * 0.3} ${x + w} ${y} Q${x + w * 0.35} ${y + h * 0.3} ${x} ${y + h} Q${x - w * 0.35} ${y + h * 0.3} ${x - w} ${y} Q${x - w * 0.35} ${y - h * 0.3} ${x} ${y - h}Z`, 'url(#gold)', INK.gold, '', 4)

const eye = (d: string, lid: string, [px, py, rx, ry]: number[]) => `
  ${shaded(d, 'url(#iris)', INK.eye, `
    <ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="${INK.eye}"/>
    <circle cx="${px + rx * 1.1}" cy="${py - ry * 0.35}" r="${rx * 0.55}" fill="#fff"/>`, 4)}
  <path d="${outline(lid)}" fill="${INK.eye}"/>`

/** Leg or feeler with a round root, so it sits on the body like a joint. */
const limb = (beads: Bead[], width = 5) => {
  const [r, d] = [beads[0][2], tube(beads)]
  return `${shaded(`${d} A${r} ${r} 0 0 0 ${d.slice(1).split(' L')[0]}Z`, 'url(#limb)', INK.limb, '', width)}${sheen(beads, 0.22, 0.85, -0.3, Math.max(1.6, r * 0.24), '#c9b2ff', 0.8)}`
}

const feeler = (name: string, beads: Bead[], box: Part['box']): Part =>
  ({ name, parent: 'head', box, pivot: [beads[0][0], beads[0][1]], svg: limb(beads) })

// ---------------------------------------------------------------- caterpillar

/** A plump ring of the body. The front of it is hidden behind the ring before it. `tilt` turns the belly to the front. */
function ring(cx: number, cy: number, rx: number, ry: number, marks: string, feet: number[] = [], tilt = 0): string {
  const P = (points: string) => outline(points.split(' ').map((p) => {
    const [x, y] = p.replace('!', '').split(',').map(Number)
    return `${(cx + rx * x).toFixed(1)},${(cy + ry * y).toFixed(1)}${p.endsWith('!') ? '!' : ''}`
  }).join(' '))
  const d = P('0,-1 .5,-.92 .88,-.58 1,-.05 .93,.5 .56,.92 0,1 -.52,.93 -.9,.56 -1,0 -.88,-.56 -.5,-.92')
  return `
    ${feet.map((x) => shaded(`M${x - 24} 380 L${x - 22} 422 C${x - 34} 426 ${x - 36} 442 ${x - 22} 442 L${x + 16} 442 C${x + 28} 442 ${x + 26} 426 ${x + 18} 422 L${x + 22} 380Z`, 'url(#limb)', INK.limb, nib([x + 4, 428], [x + 14, 426], [x + 18, 434], 3, '#b79cf5', 0.8), 5)).join('')}
    ${shaded(d, 'url(#lilac)', INK.lilac, `
      <g transform="rotate(${tilt} ${cx} ${cy})">
        ${shaded(P('-1.3,.3! -.6,.42 0,.46 .6,.36 1.3,.1! 1.4,1.4! -1.4,1.4!'), 'url(#teal)', '#3b62b4', `
          ${nib([cx + rx * 0.2, cy + ry * 0.62], [cx + rx * 0.5, cy + ry * 0.62], [cx + rx * 0.76, cy + ry * 0.5], 2.5, '#fff', 0.7)}`, 3.5)}
        ${marks}
      </g>
      ${patch(P('-1.1,-1.1 -.5,-1 -.62,-.3 -.5,.36 0,.7 .6,.72 1,.5 1.2,1.2 -1.1,1.2'), SHADE.lilac, 0.34)}
      ${patch(P('-1.1,-1 -.7,-.8 -.66,0 -.6,.9 -1.1,1'), '#2c1a78', 0.36, true)}
      ${nib([cx + rx * 0.56, cy - ry * 0.78], [cx + rx * 0.84, cy - ry * 0.56], [cx + rx * 0.87, cy - ry * 0.14], 5, '#fff', 0.75)}`, 6.5)}`
}

/** A folded wing seems to shine through the skin of the back. */
const saddle = (cx: number, top: number, w: number, h: number) => {
  const shape = (k: number) => `M${cx - w * k} ${top - 30} C${cx - w * k} ${top + h * 0.5 * k} ${cx - w * 0.5 * k} ${top + h * 0.8 * k} ${cx - w * 0.1} ${top + h * k} C${cx + w * 0.6 * k} ${top + h * 0.8 * k} ${cx + w * k} ${top + h * 0.45 * k} ${cx + w * k} ${top - 30}Z`
  return `<path d="${shape(1)}" fill="url(#night)" stroke="${INK.wing}" stroke-width="4"/><path d="${shape(0.86)}" fill="none" stroke="#ffc640" stroke-width="4"/>`
}

const FACE = outline('88,160 94,110 112,70 146,44 190,38 232,54 260,92 268,136 258,176 230,202 190,212 146,212 108,204 90,184')

const JAW = outline('90,186! 110,190 142,189 176,171! 182,186 176,202 150,214 116,213 96,205')

/** The way the light runs through the body, from the tail to the head. */
const INSIDE = 'M640 366 C590 346 540 326 470 326 C400 326 350 326 306 282 C262 240 230 200 180 134'

/** Where one ring meets the next: the light breaks out here first. */
const SEAMS = [[252, 226, 90, 100], [348, 322, 100, 104], [470, 330, 94, 96], [578, 350, 80, 80]]

export const caterpillarArt: RigArt = {
  textureScale: 0.45,
  origin: [380, 442],
  defs: [
    shared,
    blur('aura', 26, 60),
    light('face', [130, 220, 220, 40], [[0, '#9068de'], [0.55, '#b088f2'], [1, '#dcbcff']]),
    blur('inner', 20, 60),
    blur('seam', 9, 60),
    blur('hot', 1.6, 60),
    light('leaf', [40, 330, 170, 190], [[0, '#4fa83a'], [0.5, '#8bd444'], [1, '#d8f57c']]),
  ].join(''),
  parts: [
    {
      name: 'tail', box: [596, 236, 170, 216], pivot: [640, 430],
      svg: `${blade([688, 352], [736, 262], 22, -16)}${ring(662, 380, 54, 55, spot(688, 372, 9), [668])}`,
    },
    { name: 'seg4', box: [490, 200, 176, 252], pivot: [578, 436], svg: `${blade([594, 290], [630, 236], 17, -9)}${ring(578, 350, 80, 80, `${saddle(604, 266, 40, 70)}${spot(606, 298, 10)}${spot(622, 362, 8)}`, [560, 612])}` },
    { name: 'seg3', box: [366, 150, 206, 302], pivot: [470, 436], svg: `${blade([492, 256], [526, 186], 20, -10)}${ring(470, 330, 94, 96, `${saddle(500, 230, 54, 108)}${eyeSpot(500, 284, 30)}${spot(528, 344, 9)}${spot(502, 364, 6)}`, [450, 516])}` },
    { name: 'seg2', box: [240, 128, 220, 324], pivot: [348, 436], svg: `${blade([376, 240], [412, 162], 21, -11)}${ring(348, 322, 100, 104, `${saddle(384, 214, 56, 118)}${eyeSpot(384, 274, 34)}${spot(414, 340, 10)}${spot(386, 360, 6.5)}`, [316, 392])}` },
    {
      name: 'seg1', box: [150, 50, 220, 290], pivot: [306, 306],
      svg: `${blade([290, 160], [334, 100], 20, -10)}
        ${ring(252, 226, 90, 100, `${saddle(262, 122, 46, 84)}${spot(262, 172, 12)}${spot(256, 236, 8)}`, [], 42)}`,
    },
    {
      name: 'head', parent: 'seg1', box: [66, -40, 240, 270], pivot: [220, 186],
      svg: `
        ${blade([198, 60], [222, -6], 15, -8)}${blade([238, 78], [282, 14], 18, -11)}
        ${shaded(FACE, 'url(#face)', INK.lilac, `
          ${patch(outline('150,118! 166,90 206,70 258,40! 262,84 252,116 226,144 186,150 162,138'), 'url(#night)', 0.85)}
          ${patch(outline('142,116! 130,92 108,82 82,76! 82,112 92,138 116,146 134,136'), 'url(#night)', 0.85)}
          ${patch('M70 170 C130 196 220 190 276 120 L276 220 L70 220Z', SHADE.lilac, 0.36)}
          ${patch('M70 60 C92 100 84 160 110 220 L70 220Z', SHADE.lilac, 0.3)}
          ${nib([196, 48], [232, 60], [246, 84], 4.5, '#fff', 0.8)}${nib([176, 172], [190, 178], [192, 194], 3, INK.lilac, 0.7)}`, 6.5)}
        ${gem(140, 74, 11, 19)}
        <path d="M92 180 C112 176 146 178 180 167 C172 190 142 204 118 202 C104 200 94 194 92 180Z" fill="#4a1450"/>`,
    },
    feeler('feelerL', [[122, 64, 7], [104, 34, 6], [76, 18, 5], [48, 28, 4.5], [54, 48, 4]], [30, -4, 110, 90]),
    feeler('feelerR', [[160, 48, 7], [158, 14, 6], [140, -18, 5], [108, -24, 4.5], [106, -2, 4]], [90, -46, 100, 114]),
    {
      name: 'jaw', parent: 'head', box: [44, 150, 150, 74], pivot: [176, 180],
      svg: `
        ${shaded(outline('108,184! 88,172 66,174 54,190! 74,202 96,200 112,194!'), 'url(#leaf)', INK.leaf, nib([104, 188], [86, 182], [66, 188], 2.5, '#eaffb0', 0.9), 4.5)}
        <path d="${JAW}" fill="url(#face)"/>${patch(JAW, SHADE.lilac, 0.36)}
        <path d="M91 187 C94 206 112 214 134 214 C150 214 162 213 174 211" fill="none" stroke="${INK.lilac}" stroke-width="6" stroke-linecap="round"/>
        ${nib([88, 186], [132, 198], [180, 168], 3.4, INK.eye)}
        <path d="M138 191 L145 176 L153 187Z" fill="#fff6d8" stroke="${INK.eye}" stroke-width="3" stroke-linejoin="round"/>`,
    },
    {
      name: 'eyes', parent: 'head', box: [76, 56, 176, 94], pivot: [160, 112],
      svg: `
        ${shaded('M152 112 C156 84 214 68 234 102 C236 124 218 140 194 140 C172 140 156 130 152 112Z', 'url(#face)', INK.eye, '', 4)}
        ${eye('M154 112 L233 103 C234 124 218 139 194 139 C173 139 158 130 154 112Z', '146,112! 188,101 242,96! 236,108 194,112 158,120', [178, 122, 7.5, 15])}
        ${shaded('M92 112 C94 88 130 86 138 116 C136 132 126 138 114 138 C100 138 92 128 92 112Z', 'url(#face)', INK.eye, '', 4)}
        ${eye('M93 110 L138 117 C135 132 126 137 114 137 C101 137 94 127 93 110Z', '86,104! 112,106 144,118! 116,118 94,115', [106, 123, 5.5, 12])}`,
    },
    {
      name: 'eyesHurt', parent: 'head', hidden: true, box: [80, 60, 170, 90], pivot: [160, 112],
      svg: `<g fill="none" stroke="#ffdc52" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M226 92 L176 116 L222 132"/><path d="M98 100 L130 118 L100 130"/></g>`,
    },
    {
      name: 'leaf', parent: 'seg1', box: [14, 180, 250, 210], pivot: [206, 270],
      svg: `
        ${limb([[206, 246, 12], [168, 234, 10], [146, 242, 7], [128, 258, 3]])}
        ${shaded(outline('38,206! 60,224 84,214! 98,232 122,222! 134,238 156,230! 166,262 156,314 116,352 88,378! 58,352 34,312 26,254'), 'url(#leaf)', INK.leaf, `
          ${patch('M20 190 L64 206 C74 260 82 320 90 390 L20 390Z', SHADE.leaf, 0.45)}
          ${nib([88, 376], [82, 300], [92, 226], 4, '#eaffb0', 0.95)}
          ${nib([86, 330], [62, 314], [38, 300], 3, '#eaffb0', 0.8)}${nib([86, 330], [120, 314], [150, 300], 3, '#4f9a38', 0.8)}
          ${nib([86, 290], [60, 272], [32, 258], 3, '#eaffb0', 0.8)}${nib([86, 290], [120, 276], [156, 256], 3, '#4f9a38', 0.8)}`, 5.5)}
        ${limb([[218, 274, 14], [182, 268, 12], [152, 262, 9], [126, 278, 3]])}${limb([[232, 306, 15], [194, 314, 12], [160, 302, 9], [130, 320, 3]])}`,
    },
    {
      name: 'glow', hidden: true, box: [-20, -90, 860, 620], pivot: [380, 300],
      // Gold on lilac turns grey, so the gold stays around the body and the light inside is white.
      svg: `<mask id="around" maskUnits="userSpaceOnUse" x="-20" y="-90" width="860" height="620"><rect x="-20" y="-90" width="860" height="620" fill="#fff"/><g fill="#000" filter="url(#hot)">${[...SEAMS, [662, 380, 54, 55]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`).join('')}<path d="${FACE}"/></g></mask>
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <g mask="url(#around)"><path d="${INSIDE}" stroke="#ffdc4a" stroke-width="200" opacity=".7" filter="url(#aura)"/></g>
        <path d="${INSIDE}" stroke="#fffdee" stroke-width="80" opacity=".6" filter="url(#inner)"/>
        ${SEAMS.map(([cx, cy, rx, ry]) => {
          const d = `M${cx + rx * 0.4} ${cy - ry * 0.96} C${cx + rx * 1.1} ${cy - ry * 0.72} ${cx + rx * 1.14} ${cy + ry * 0.66} ${cx + rx * 0.5} ${cy + ry * 0.94}`
          return `<path d="${d}" stroke="#ffc21e" stroke-width="30" opacity=".9" filter="url(#seam)"/><path d="${d}" stroke="#fffbe2" stroke-width="8" filter="url(#hot)"/>`
        }).join('')}</g>`,
    },
  ],
}

// ---------------------------------------------------------------- butterfly

const NEAR = { root: [424, 330] as Point, side: 1 }
const FAR = { root: [388, 330] as Point, side: -0.82 }
type Side = typeof NEAR

/** Wings are drawn once, as the distance from the shoulder. The far side is mirrored and narrower. */
const place = ({ root, side }: Side, x: number, y: number): Point => [root[0] + side * x, root[1] + y]
const mapped = (side: Side, points: string) => outline(points.split(' ').map((p) => {
  const [x, y] = p.replace('!', '').split(',').map(Number)
  return `${place(side, x, y).map((v) => v.toFixed(1))}${p.endsWith('!') ? '!' : ''}`
}).join(' '))

const between = (a: Point, b: Point, v: number): Point => [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v]

interface Wing {
  shape: string
  /** Ends of the veins. A coloured cell lies between every two of them. */
  veins: Point[]
  /** Sharp points on the edge: the tip, then a spot on both sides where the blade begins. */
  blades: [Point, Point, Point][]
  spot: Bead
  dots: Bead[]
}

const UPPER: Wing = {
  shape: '-20,-20! 30,-110 110,-206 214,-284 330,-332 466,-372! 404,-306 390,-256 412,-214 474,-184! 396,-172 356,-146 354,-112 398,-54! 326,-68 280,-52 220,-22 110,6 0,20!',
  veins: [[180, -226], [340, -304], [326, -216], [316, -140], [280, -82], [130, -14]],
  blades: [[[466, -372], [318, -340], [386, -282]], [[474, -184], [388, -240], [376, -162]], [[398, -54], [348, -128], [306, -64]]],
  spot: [240, -170, 56],
  dots: [[352, -270, 7], [364, -220, 6], [336, -122, 7], [270, -62, 6], [206, -36, 5]],
}
const LOWER: Wing = {
  shape: '-10,-10! 110,-18 236,0 386,14! 320,62 300,106 320,158 382,214! 300,206 254,224 238,262 262,340 336,430! 236,384 176,310 130,226 80,130 0,50!',
  veins: [[250, 22], [286, 70], [272, 150], [226, 210], [180, 262]],
  blades: [[[386, 14], [292, -2], [312, 74]], [[382, 214], [304, 134], [276, 214]], [[336, 430], [250, 318], [222, 390]]],
  spot: [188, 100, 34],
  dots: [[302, 40, 6], [285, 108, 5], [262, 190, 7], [222, 238, 6], [212, 294, 5]],
}

function wing(side: Side, { shape, veins, blades, dots, spot: [ex, ey, er] }: Wing, far = false, awake = true): string {
  const at = (p: Point, t = 1) => place(side, p[0] * t, p[1] * t)
  const say = (p: Point) => p.map((v) => v.toFixed(1)).join(',')
  const cells = veins.slice(1).map((b, i) => {
    const [l, m, r] = [0.06, 0.5, 0.94].map((v) => between(veins[i], b, v))
    return outline(`${say(at(m, 0.12))}! ${say(at(l, 0.6))} ${say(at(l, 0.92))} ${say(at(m, 1))} ${say(at(r, 0.92))} ${say(at(r, 0.6))}`)
  })
  const [x, y] = place(side, ex, ey)
  return shaded(mapped(side, shape), 'url(#night)', INK.wing, `
    ${cells.map((d) => `<path d="${d}" fill="url(#${awake ? 'cells' : 'cellsLow'}${far ? 'Far' : ''})" stroke="${INK.wing}" stroke-width="3"/>`).join('')}
    ${far ? patch(mapped(side, shape), INK.wing, 0.16) : ''}
    ${dots.map(([x, y, r]) => { const [cx, cy] = place(side, x, y); return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffd766"/>` }).join('')}
    ${blades.map(([tip, a, b]) => {
      const back = `Q${place(side, tip[0] * 0.86, tip[1] * 0.88)}`
      const [p, q, r] = [tip, a, b].map((v) => place(side, ...v))
      return shaded(`M${p} L${q} ${back} ${r}Z`, 'url(#gold)', INK.gold, patch(`M${p} L${place(side, ...between(a, b, 0.5))} L${r}Z`, SHADE.gold, 0.4), 3.5)
    }).join('')}
    ${awake ? glare(x, y, er, side.side) : eyeSpot(x, y, er, 0, far ? 0.84 : 1)}
    ${far ? '' : nib(place(side, veins[0][0] * 0.55, veins[0][1] * 0.86), place(side, veins[0][0] * 1.02, veins[0][1] * 1.16), place(side, veins[0][0] * 1.7, veins[0][1] * 1.34), 4, '#c9b2ff', awake ? 0.8 : 0)}`, 6.5)
}

const ABDOMEN: Bead[] = [[410, 360, 32], [420, 420, 37], [434, 480, 33], [434, 540, 26], [416, 592, 18], [388, 620, 10]]
const SPINE = follow(ABDOMEN)
const HEAD = outline('312,208 314,166 336,132 376,116 420,124 448,154 452,196 436,234 402,262 364,284 336,292! 320,264 312,238')

/** Hip, knee and tip. The hips hide under the ruff. */
const LEGS: [Point, Point, Point][] = [[[408, 350], [372, 448], [396, 546]], [[384, 338], [318, 414], [314, 516]], [[364, 326], [286, 366], [214, 306]]]

export const butterflyArt: RigArt = {
  textureScale: 0.45,
  origin: [410, 815],
  defs: [
    shared,
    light('cells', [430, 330, 790, 90], [[0, '#8a5ce6'], [0.4, '#c79cff'], [0.68, '#74dfea'], [1, '#c4fff2']]),
    light('cellsFar', [380, 330, 90, 90], [[0, '#7a4fd6'], [0.4, '#b288f4'], [0.68, '#62cde0'], [1, '#a4f2ea']]),
    light('cellsLow', [430, 340, 720, 540], [[0, '#8a5ce6'], [0.4, '#c094fb'], [0.72, '#74dfea'], [1, '#b8fff0']]),
    light('cellsLowFar', [380, 340, 150, 540], [[0, '#7a4fd6'], [0.4, '#ac82f0'], [0.72, '#62cde0'], [1, '#9cece4']]),
  ].join(''),
  parts: [
    { name: 'wingBackLower', box: [56, 290, 350, 490], pivot: FAR.root, svg: wing(FAR, LOWER, true, false) },
    { name: 'wingBackUpper', box: [-14, -60, 430, 430], pivot: FAR.root, svg: wing(FAR, UPPER, true) },
    { name: 'wingFrontLower', box: [400, 290, 430, 490], pivot: NEAR.root, svg: wing(NEAR, LOWER, false, false) },
    { name: 'wingFrontUpper', box: [390, -60, 526, 430], pivot: NEAR.root, svg: wing(NEAR, UPPER) },
    {
      name: 'tail', box: [280, 320, 210, 370], pivot: [410, 380],
      svg: `${blade([400, 606], [300, 640], 15, -14)}
        ${shaded(`${tube(ABDOMEN)}Z`, 'url(#lilac)', INK.lilac, `
          <path d="M${run(beside(SPINE, 1.4))} L${run(beside(SPINE, 0.25).reverse())}Z" fill="url(#teal)" stroke="#3b62b4" stroke-width="3.5"/>
          ${patch(`M${run(beside(SPINE, 1.4))} L${run(beside(SPINE, 0.55).reverse())}Z`, SHADE.lilac, 0.26)}
          ${[0.3, 0.44, 0.57, 0.69, 0.8].map((t) => {
            const [a, b, c] = [1.15, 0, -1.15].map((v) => beside(SPINE, v)[Math.round(t * (SPINE.length - 1))])
            return nib(a, [b[0] * 2 - (a[0] + c[0]) / 2, b[1] + 22], c, 3, INK.lilac, 0.85)
          }).join('')}
          ${[[0.38, 8], [0.51, 7], [0.63, 6], [0.745, 5]].map(([t, r]) => { const [x, y] = beside(SPINE, -0.32)[Math.round(t * (SPINE.length - 1))]; return spot(x, y + 6, r) }).join('')}
          ${sheen(ABDOMEN, 0.2, 0.75, -0.66, 3, '#fff', 0.7)}`, 6)}`,
    },
    {
      name: 'body', box: [340, 280, 130, 130], pivot: [408, 350],
      svg: shaded(outline('362,300 440,296 456,340 444,384 410,400 374,386 356,344'), 'url(#lilac)', INK.lilac, `
        ${shaded(outline('340,290! 400,300 396,350 408,410! 340,410!'), 'url(#teal)', '#3b62b4', '', 3.5)}
        ${patch('M340 290 L480 290 L470 340 C430 366 390 360 376 410 L340 410Z', SHADE.lilac, 0.45)}`, 6),
    },
    {
      name: 'legs', parent: 'body', box: [200, 290, 230, 280], pivot: [392, 340],
      svg: LEGS.map(([hip, knee, tip]) => `${blade(knee, tip, 9, tip[1] > 400 ? 12 : -14)}${limb([[...hip, 11], [...between(hip, knee, 0.5), 11], [...knee, 8], [...knee, 8]], 4.5)}${spot(...knee, 9)}`).join(''),
    },
    {
      name: 'collar', parent: 'body', box: [290, 170, 230, 200], pivot: [404, 300],
      svg: shaded(outline('300,274! 330,250 380,220 430,204 484,190! 470,230 496,258! 476,274 486,306! 460,306 452,338! 434,328 414,356! 396,332 366,344! 356,318 324,322! 326,298'), 'url(#ruff)', INK.ruff, `
        ${patch('M290 230 L470 200 C478 250 420 296 340 306 L290 330Z', SHADE.ruff, 0.5)}
        ${nib([460, 236], [464, 256], [456, 282], 4, SHADE.ruff, 0.7)}${nib([446, 280], [444, 300], [430, 314], 4, SHADE.ruff, 0.7)}${nib([402, 300], [404, 318], [398, 328], 4, SHADE.ruff, 0.7)}`, 5.5),
    },
    {
      name: 'head', parent: 'body', box: [290, 20, 270, 290], pivot: [400, 262],
      svg: `
        ${blade([412, 136], [474, 44], 14, -13)}${blade([438, 164], [540, 100], 16, -17)}
        ${shaded(HEAD, 'url(#lilac)', INK.lilac, `
          ${patch(outline('356,214! 372,180 412,160 456,134! 458,176 444,204 418,228 384,230'), 'url(#night)', 0.85)}
          ${patch(outline('350,212! 340,184 322,170 300,160! 304,214 314,230 336,230'), 'url(#night)', 0.85)}
          ${patch('M296 226 C350 262 420 250 464 170 L464 300 L296 300Z', SHADE.lilac, 0.38)}
          ${nib([392, 126], [424, 134], [438, 156], 4, '#fff', 0.8)}`, 6)}
        ${gem(350, 156, 10, 19)}
        ${nib([326, 254], [348, 264], [378, 244], 3.2, INK.eye)}<path d="M346 260 L356 258 L352 272Z" fill="#fff6d8" stroke="${INK.eye}" stroke-width="2.5" stroke-linejoin="round"/>`,
    },
    feeler('feelerL', [[346, 136, 7], [330, 66, 6], [282, 8, 5], [226, 0, 4], [214, 44, 3], [250, 54, 2]], [200, -20, 170, 170]),
    feeler('feelerR', [[384, 126, 7], [388, 48, 6], [424, -24, 5], [480, -36, 4], [494, 10, 3], [460, 20, 2]], [360, -60, 160, 200]),
    {
      name: 'eyes', parent: 'head', box: [296, 160, 160, 80], pivot: [370, 200],
      svg: `
        ${eye('M364 210 L432 184 C432 208 416 226 394 226 C378 226 368 220 364 210Z', '356,212! 390,186 442,170! 436,188 398,200 370,216', [386, 208, 6, 14])}
        ${eye('M308 192 L346 210 C342 222 336 226 326 226 C314 226 308 210 308 192Z', '300,180! 324,186 350,212! 326,202 308,196', [320, 210, 4.5, 12])}`,
    },
    {
      name: 'eyesHurt', parent: 'head', hidden: true, box: [296, 160, 160, 80], pivot: [370, 200],
      svg: `<g fill="none" stroke="#ffdc52" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M430 180 L380 204 L428 222"/><path d="M310 188 L342 206 L312 220"/></g>`,
    },
  ],
}
