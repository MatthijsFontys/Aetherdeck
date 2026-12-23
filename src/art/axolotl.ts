import { beside, blur, flat, follow, glow, run, sheen, sparkle, tube, type Bead, type Point } from './jellyfish'
import { light, outline } from './mage'
import { gradient, nib, patch, radial, shaded, softFilter, type Part, type RigArt } from './rig'

// An old river shaman: pearl skin, a crown of coral gills and a cloak of pondweed. Light comes from
// the upper right, shadows fall to the lower left.
const INK = { skin: '#5b2f78', gill: '#7a1650', fin: '#80205f', leaf: '#103f52', wood: '#4a2b42', water: '#1f6796', eye: '#24124f' }
const LINE = 5.5

const defs = [
  softFilter(9),
  blur('blend', 2.5, 20),
  blur('dusk', 18, 60),
  blur('glare', 8, 200),
  blur('gleam', 2.5, 200),
  light('skin', [200, 520, 420, 130], [[0, '#a483d6'], [0.4, '#dcaee2'], [0.75, '#f8cfe2'], [1, '#fff0f0']]),
  light('skinShade', [200, 520, 420, 130], [[0, '#7d62bd'], [0.45, '#ab83cf'], [1, '#d79fd0']]),
  light('fin', [390, 480, 700, 230], [[0, '#c04a9c'], [0.35, '#ee4f98'], [0.66, '#ff8580'], [0.82, '#ffc9b8'], [0.92, '#8ff2e0'], [1, '#48dcd8']]),
  gradient('leaf', [[0, '#1d6474'], [0.6, '#2b8f8c'], [1, '#5fc9a4']]),
  gradient('wood', [[0, '#7c4e68'], [0.5, '#b98390'], [1, '#d9a9a4']], 'h'),
  flat('water', 455, 565, [[0, '#c6fbf4'], [0.35, '#6fdfee'], [1, '#3a9fdc']]),
  flat('waterBack', 440, 560, [[0, '#a4eef2'], [1, '#3c93cf']]),
  `<linearGradient id="knee" gradientUnits="userSpaceOnUse" x1="320" y1="0" x2="394" y2="0"><stop offset="0" stop-color="${INK.skin}"/><stop offset="1" stop-color="${INK.skin}" stop-opacity="0"/></linearGradient>`,
  radial('orb', [[0, '#ffffff'], [0.4, '#c8fff4'], [0.75, '#4fe0dc'], [1, '#2aa6c6']], 'cx="0.6" cy="0.36" r="0.7"'),
  radial('halo', [[0, '#c0fff2', 0.95], [0.45, '#6ff2e2', 0.5], [0.75, '#6ff2e2', 0.14], [1, '#6ff2e2', 0]]),
  radial('eye', [[0, '#ffffff'], [0.4, '#dafff6'], [0.75, '#66f0e2'], [1, '#2cc4d2']]),
].join('')

/** Area around a set of points. */
function around(points: Point[], room = 14): Part['box'] {
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)]
  const [x, y] = [Math.min(...xs) - room, Math.min(...ys) - room]
  return [x, y, Math.max(...xs) + room - x, Math.max(...ys) + room - y]
}

let clips = 0

/** Overlapping shapes that become one, with a single outline. The lit side is the same shape moved towards the light. */
function fused(shapes: string[], fill: string, shade: string, ink: string, inside = '', shift = 5): string {
  const id = `ax${clips++}`
  const each = (attrs = '') => shapes.map((d) => `<path d="${d}" ${attrs}/>`).join('')
  return `<g fill="none" stroke="${ink}" stroke-width="${LINE * 2}" stroke-linejoin="round" stroke-linecap="round">${each()}</g>
    <clipPath id="${id}">${each()}</clipPath><g clip-path="url(#${id})"><g fill="${shade}">${each()}</g><g fill="${fill}" transform="translate(${shift} ${-shift})">${each()}</g>${inside}</g>`
}

/** The curve through the beads, with all points equally far apart. */
function even(beads: Bead[], count = 60): Bead[] {
  const spots = follow(beads)
  const far = [0]
  spots.slice(1).forEach(([x, y], i) => far.push(far[i] + Math.hypot(x - spots[i][0], y - spots[i][1])))
  return Array.from({ length: count + 1 }, (_, i) => {
    const goal = (far[far.length - 1] * i) / count
    const k = Math.max(1, far.findIndex((f) => f >= goal - 1e-6))
    const t = (goal - far[k - 1]) / (far[k] - far[k - 1] || 1)
    return [0, 1, 2].map((c) => spots[k - 1][c] + (spots[k][c] - spots[k - 1][c]) * t) as Bead
  })
}

// ---------------------------------------------------------------- gills

/** Coral branch: a bending stalk with feathers on both sides, glowing at the tip. */
function gill(name: string, beads: Bead[], length: number, pairs = 6): Part {
  const spots = even(beads)
  const [base, middle, tip] = [beads[0], beads[2], beads[beads.length - 1]]
  // Feathers on the inside of the bend stand out more, or they would lie on top of each other.
  const inside = Math.sign((middle[0] - base[0]) * (tip[1] - middle[1]) - (middle[1] - base[1]) * (tip[0] - middle[0]))
  const ends: Point[] = []
  const feathers = Array.from({ length: pairs }, (_, k) => {
    const t = 0.92 - (0.72 * k) / (pairs - 1)
    const at = Math.round(t * 60)
    const [x, y] = spots[at]
    const [p, q] = [spots[at - 3], spots[Math.min(60, at + 3)]]
    const along = Math.atan2(q[1] - p[1], q[0] - p[0])
    return [-1, 1].map((side) => {
      const open = 1.05 - t * 0.5 + (side === inside ? 0.3 : 0)
      const reach = length * (0.45 + 0.7 * Math.sin(Math.PI * (0.2 + t * 0.78)))
      const go = (turn: number, far: number) => {
        const spot: Point = [x + Math.cos(along + side * turn) * far, y + Math.sin(along + side * turn) * far]
        ends.push(spot)
        return `${spot[0].toFixed(1)} ${spot[1].toFixed(1)}`
      }
      return `M${go(open, 0)} Q${go(open - 0.2, reach * 0.5)} ${go(open - 0.2, reach)} Q${go(open + 0.3, reach * 0.72)} ${go(open + 1.1, 9)}Z`
    })
  }).flat()
  const stalk = tube(beads)
  const fill = `url(#${name}Fill)`
  const all = [...feathers, stalk]
  return {
    name, parent: 'head', pivot: [base[0], base[1]],
    box: around([...ends, [tip[0] - 24, tip[1] - 24], [tip[0] + 24, tip[1] + 24], [base[0] - 16, base[1] - 16], [base[0] + 16, base[1] + 16]]),
    svg: `${light(`${name}Fill`, [base[0], base[1], tip[0], tip[1]], [[0, '#b52480'], [0.35, '#f0468e'], [0.62, '#ff8272'], [0.78, '#ffd0ba'], [0.92, '#6ff0de'], [1, '#46dcdc']])}
      ${glow(tip[0], tip[1], 36, 'halo')}
      <g fill="none" stroke="${INK.gill}" stroke-width="${LINE * 2 - 1.5}" stroke-linejoin="round">${all.map((d) => `<path d="${d}"/>`).join('')}</g>
      ${[...feathers].reverse().map((d) => `<path d="${d}" fill="${fill}" stroke="${INK.gill}" stroke-width="2" stroke-linejoin="round"/>`).join('')}
      ${shaded(stalk, fill, INK.gill, `<path d="${stalk}" fill="none" stroke="#a81f74" stroke-width="7" opacity=".45" filter="url(#blend)"/>${sheen(beads, 0.2, 0.94, -0.1, 2.4, '#ffe6dc', 0.9)}`, 2.4)}`,
  }
}

const GILLS: [string, Bead[], number][] = [
  ['gillL3', [[204, 206, 12], [180, 212, 10], [152, 204, 8], [130, 178, 4]], 38],
  ['gillL2', [[202, 176, 13], [170, 160, 11], [140, 126, 8], [128, 78, 4]], 46],
  ['gillL1', [[232, 140, 13], [208, 106, 11], [194, 64, 8], [206, 12, 4]], 48],
  ['gillR3', [[402, 206, 13], [444, 220, 12], [496, 210, 9], [538, 172, 5]], 46],
  ['gillR2', [[402, 170, 14], [446, 156, 12], [490, 118, 9], [512, 62, 5]], 52],
  ['gillR1', [[366, 134, 14], [394, 102, 12], [410, 58, 9], [402, 4, 5]], 50],
]

// ---------------------------------------------------------------- tail

const SPINE: Bead[] = [[345, 450, 38], [400, 474, 36], [470, 484, 30], [545, 460, 22], [600, 398, 15], [638, 326, 9], [688, 270, 5], [752, 250, 1]]
const spine = even(SPINE, 80)
/** The fin is widest past the middle, and waves softly between the rays. */
const finWidth = (side: 1 | -1) => (t: number) => {
  const swell = Math.min(1, 0.45 + t * 1.3) * Math.min(1, (1 - t) * 2.1) ** 0.75
  return side * swell * ((side < 0 ? 72 : 56) - Math.cos(t * Math.PI * 14) * (side < 0 ? 2.5 : 4.5))
}
const [finTop, finLow] = [beside(spine, 0, finWidth(-1)), beside(spine, 0, finWidth(1))]
const FIN = `M${run(finTop)} L${run([...finLow].reverse())}Z`
const ray = (edge: Point[], to: number) => {
  const [a, b] = [spine[Math.round((to - 0.1) * 80)], edge[Math.round(to * 80)]]
  const lean = spine[Math.round(to * 80 - 3)]
  return nib([a[0], a[1]], [(b[0] + lean[0]) / 2, (b[1] + lean[1]) / 2], b, 2.6, INK.fin, 0.5)
}
const RAYS = [2, 3, 4, 5, 6].map((i) => ray(finTop, i / 7) + ray(finLow, i / 7)).join('')
const MUSCLE = tube(SPINE)

// ---------------------------------------------------------------- limbs and cloak

const finger = (from: Point, by: Point, to: Point) => tube([[...from, 9], [...by, 6], [...by, 6], [...to, 4.5]] as Bead[])
/** Finger seen from the front, around the staff. */
const grip = (x: number, y: number) => `M${x - 14} ${y - 8} L${x + 12} ${y - 9} A8 8 0 0 1 ${x + 13} ${y + 7} L${x - 13} ${y + 8} A8 8 0 0 1 ${x - 14} ${y - 8}Z`
const GRIPS: Point[] = [[96, 336], [100, 350], [104, 364], [108, 378]]

const ARM_L: Bead[] = [[272, 306, 20], [226, 340, 18], [182, 364, 15], [144, 366, 12], [118, 360, 16], [104, 358, 16]]
const ARM_R: Bead[] = [[340, 304, 21], [384, 346, 18], [420, 374, 15], [446, 368, 11], [464, 354, 12], [472, 348, 12]]
const HAND_R: [Point, Point][] = [[[446, 336], [441, 306]], [[494, 330], [508, 298]], [[504, 340], [529, 314]], [[502, 351], [538, 336]]]

type Leaf = [from: Point, to: Point, width: number]
/** Spot on or beside a hanging leaf. */
const onLeaf = ([from, to, width]: Leaf) => (t: number, side: number) => {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]]
  const len = Math.hypot(dx, dy)
  return `${(from[0] + dx * t - (dy / len) * width * side).toFixed(1)} ${(from[1] + dy * t + (dx / len) * width * side).toFixed(1)}`
}
function leafPath(leaf: Leaf): string {
  const at = onLeaf(leaf)
  return `M${at(0, 0.5)} C${at(0.35, 1.25)} ${at(0.7, 0.9)} ${at(1, 0)} C${at(0.7, -0.9)} ${at(0.35, -1.25)} ${at(0, -0.5)}Z`
}
function drawLeaf(leaf: Leaf): string {
  const at = onLeaf(leaf)
  const [from, to] = leaf
  return shaded(leafPath(leaf), 'url(#leaf)', INK.leaf, `
    ${patch(`M${at(-0.1, 0)} L${at(1.05, 0)} L${at(1, 2)} L${at(-0.1, 2)}Z`, '#0f4a63', 0.5)}
    ${nib(from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], to, 2.2, '#0f4a63', 0.8)}`, LINE)
}
const LEAVES: Leaf[] = [
  [[262, 268], [206, 326], 17], [[352, 268], [404, 322], 17], [[274, 274], [230, 356], 17], [[340, 274], [378, 354], 17],
  [[290, 278], [262, 376], 17], [[324, 278], [342, 378], 17], [[307, 280], [303, 392], 18],
]
const PEARLS: [number, number, number][] = [[256, 270, 8], [271, 282, 8], [287, 291, 9], [328, 291, 9], [344, 282, 8], [358, 270, 8]]

const TORSO = outline('270,222 264,262 256,300 258,345 252,392 242,440 236,488 238,545! 426,545! 424,488 408,436 380,392 364,346 360,300 350,262 348,222')
const HAUNCH = 'M396 410 C356 396 314 412 294 440 C284 456 288 470 296 484 C304 500 304 520 302 545 L446 545 L446 410Z'
const FACE = outline('300,112 350,113 392,130 416,162 421,198 404,230 364,249 306,259 250,254 206,238 181,210 183,172 206,137 248,116')

const WATER = outline('148,546 126,530 118,506 130,484 156,474 184,482! 166,490 164,504 180,514 206,510 232,498 262,504 292,516 326,508 360,494 398,502 430,514 462,500 492,474 528,464 560,478! 538,484 528,500 540,516 568,522 582,538 556,552 512,552 470,563 410,558 350,568 280,560 226,564 186,552')
const WATER_BACK = outline('170,530 184,496 214,470 236,488 262,474 400,470 424,452 452,446 476,462 494,494 520,530 440,552 250,552')

const drop = (x: number, y: number, r: number, turn = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${r / 10})"><path d="M0 -15 C4 -7 10 -2 10 4 A10 10 0 0 1 -10 4 C-10 -2 -4 -7 0 -15Z" fill="url(#orb)" stroke="${INK.water}" stroke-width="${40 / r}"/><ellipse cx="4" cy="1" rx="2.4" ry="3.6" fill="#fff"/></g>`

// ---------------------------------------------------------------- face

const EYE_L = 'M204 179 C220 174 240 175 255 183 C250 196 240 204 226 203 C213 202 206 192 204 179Z'
const EYE_R = 'M309 183 C328 174 356 171 378 176 C376 193 362 205 343 205 C326 205 314 196 309 183Z'
const eyes = (shapes: string[], extra: string) => `
  ${shapes.map((d) => `<path d="${d}" fill="#5ff0e4" stroke="#5ff0e4" stroke-width="12" stroke-linejoin="round" opacity=".6" filter="url(#glare)"/>`).join('')}
  ${shapes.map((d) => shaded(d, '#2a8fae', INK.eye, `<path d="${d}" fill="url(#eye)" transform="translate(0 5)"/>`, 5)).join('')}${extra}`
const LASHES = patch('M256 182 C242 170 218 167 195 174 C201 176 203 178 204 184 C220 178 240 179 256 184Z M308 182 C326 167 358 162 393 171 C386 173 381 176 379 182 C356 175 330 177 308 184Z', INK.eye, 1)
const slit = (x: number, y: number, rx: number, ry: number) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${INK.eye}"/>`

const GROUND: Point = [330, 552]
const NECK: Point = [306, 244]
const LOOK: Point = [290, 188]

export const axolotlArt: RigArt = {
  textureScale: 0.5,
  origin: GROUND,
  defs,
  parts: [
    { name: 'waterBack', box: [150, 425, 390, 145], pivot: GROUND, svg: shaded(WATER_BACK, 'url(#waterBack)', INK.water, '', LINE) },
    // The pale light around the body lifts it off the green meadow.
    { name: 'body', box: [160, 190, 330, 380], pivot: GROUND, svg: `<path d="M270 250 L350 250 L380 380 L410 470 L240 470 L250 380Z" fill="#fff2fb" stroke="#fff2fb" stroke-width="22" opacity=".8" filter="url(#dusk)"/>` },
    {
      name: 'tail', parent: 'body', box: [310, 200, 462, 372], pivot: [372, 466],
      svg: `${shaded(FIN, 'url(#fin)', INK.fin, `
        ${patch(`M${run(finLow)} L${run(beside(spine, 0, (t) => finWidth(1)(t) * 0.45).reverse())}Z`, '#8a2a86', 0.35)}
        ${RAYS}
        <path d="M${run(finTop)}" fill="none" stroke="#ffe9e2" stroke-width="16" opacity=".7" filter="url(#blend)"/>`, LINE)}
        ${shaded(MUSCLE, 'url(#skin)', '#a3478f', `
          <path d="${MUSCLE}" fill="none" stroke="#9a6cc8" stroke-width="26" opacity=".5" filter="url(#soft)"/>
          ${sheen(SPINE, 0.2, 0.78, -0.45, 3, '#fff', 0.8)}`, 3)}`,
    },
    {
      name: 'armL', parent: 'body', box: around(ARM_L.map(([x, y]) => [x, y]), 40), pivot: [264, 312],
      svg: fused([tube(ARM_L)], 'url(#skin)', 'url(#skinShade)', INK.skin, sheen(ARM_L, 0.35, 0.8, -0.5, 2.6)),
    },
    {
      name: 'staff', parent: 'armL', box: [-20, 90, 200, 470], pivot: [104, 358],
      svg: `${glow(48, 180, 62, 'halo')}
        ${fused([
          tube([[84, 290, 7], [88, 246, 8], [100, 218, 7], [98, 190, 3]]),
          tube([[110, 380, 8], [140, 474, 7], [158, 526, 7]]),
          tube([[158, 526, 7], [128, 440, 9], [102, 350, 10], [78, 262, 11], [58, 232, 11], [24, 214, 11], [8, 178, 10], [22, 138, 9], [58, 124, 8], [88, 142, 4]]),
        ], 'url(#wood)', '#6b415c', INK.wood, `${nib([96, 330], [108, 400], [126, 480], 2.4, INK.wood, 0.5)}${nib([66, 240], [84, 268], [92, 306], 2.4, INK.wood, 0.5)}`, 4)}
        ${shaded('M26 180 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0Z', 'url(#orb)', INK.water, patch('M26 178 C34 200 56 204 72 188 L70 210 L30 210Z', '#1f86b4', 0.5), 5)}
        <ellipse cx="58" cy="170" rx="8" ry="5" fill="#fff" transform="rotate(35 58 170)"/>`,
    },
    {
      name: 'handL', parent: 'armL', box: [66, 318, 80, 84], pivot: [104, 358],
      svg: fused(GRIPS.map(([x, y]) => grip(x, y)), 'url(#skin)', 'url(#skinShade)', INK.skin, GRIPS.slice(1).map(([x, y]) => nib([x - 24, y - 6], [x, y - 8], [x + 16, y - 9], 2.6, INK.skin)).join(''), 3),
    },
    {
      name: 'torso', parent: 'body', box: [210, 206, 222, 350], pivot: GROUND,
      svg: shaded(TORSO, 'url(#skin)', INK.skin, `
        ${patch('M230 300 C262 340 262 420 254 550 L200 550 L200 300Z', '#7d5cc0', 0.45, true)}
        ${patch('M274 330 C322 340 334 400 318 450 C304 480 300 510 304 550 L252 550 C240 470 246 390 274 330Z', '#fff4f4', 0.6, true)}
        ${patch('M230 330 L268 330 C262 390 246 440 262 550 L220 550Z', '#8262c6', 0.35)}
        <g fill="#6a45ac" opacity=".5" transform="translate(-7 15)"><path d="M240 220 H380 V310 H240Z ${LEAVES.map(leafPath).join('')}"/></g>
        ${[424, 446].map((y) => nib([262, y], [288, y + 9], [314, y - 2], 1.8, INK.skin, 0.35)).join('')}
        <clipPath id="haunch"><path d="${HAUNCH}"/></clipPath><path d="${HAUNCH}" fill="#6a45ac" opacity=".35" transform="translate(-13 9)"/>${patch(HAUNCH, 'url(#skin)', 1)}
        <g clip-path="url(#haunch)">${patch('M270 450 C296 452 306 470 322 484 C340 500 370 508 430 500 L430 550 L270 550Z', '#8262c6', 0.35)}</g>
        <path d="${HAUNCH}" fill="none" stroke="url(#knee)" stroke-width="5"/>
        ${patch('M380 340 C400 390 416 440 414 490 C400 440 384 400 370 350Z', '#fff', 0.7, true)}
        ${nib([392, 424], [410, 450], [412, 484], 3, '#fff', 0.85)}
        ${[[378, 452, 6], [392, 470, 4], [372, 474, 3.5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a86cc4" opacity=".6"/>`).join('')}`, LINE),
    },
    {
      name: 'armR', parent: 'body', box: around([...ARM_R.map(([x, y]): Point => [x, y]), ...HAND_R.map(([, tip]) => tip)], 34), pivot: [348, 308],
      svg: fused([tube(ARM_R), ...HAND_R.map(([by, tip]) => finger([468, 349], by, tip))], 'url(#skin)', 'url(#skinShade)', INK.skin, sheen(ARM_R, 0.3, 0.75, -0.45, 2.8)),
    },
    { name: 'orb', parent: 'armR', box: [422, 242, 104, 100], pivot: [474, 294], svg: `${glow(474, 284, 36, 'halo')}${drop(474, 296, 14)}` },
    {
      name: 'mantle', parent: 'body', box: [190, 236, 230, 176], pivot: [306, 262],
      svg: `${LEAVES.map(drawLeaf).join('')}
        ${nib([250, 262], [306, 322], [364, 262], 5, INK.leaf)}
        ${PEARLS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3ea" stroke="${INK.skin}" stroke-width="3.5"/><circle cx="${x + 2}" cy="${y - 2}" r="${r * 0.35}" fill="#fff"/>`).join('')}
        ${drop(307, 302, 15)}`,
    },
    { name: 'head', parent: 'body', box: [130, 60, 344, 250], pivot: NECK, svg: `<path d="M196 190 C200 130 240 112 300 112 C370 112 408 140 410 190Z" fill="#fff2fb" stroke="#fff2fb" stroke-width="20" opacity=".7" filter="url(#dusk)"/>` },
    ...GILLS.map((g) => gill(...g)),
    // Behind the face, so the light never spills over the eyes.
    {
      name: 'regrow', parent: 'head', hidden: true, box: [60, -60, 540, 340], pivot: NECK,
      svg: `${GILLS.map(([, beads]) => { const [x, y] = beads[beads.length - 1]; return `<path d="M${run(even(beads).slice(16).map(([a, b]): Point => [a, b]))}" fill="none" stroke="#7ffbe9" stroke-width="40" stroke-linecap="round" opacity=".5" filter="url(#glare)"/><path d="M${run(even(beads).slice(18).map(([a, b]): Point => [a, b]))}" fill="none" stroke="#dcfff8" stroke-width="17" stroke-linecap="round" opacity=".85" filter="url(#gleam)"/>${sheen(beads, 0.3, 1, 0, 5, '#eafffa', 0.95)}${glow(x, y, 40, 'halo')}${sparkle(x, y, 20, '#fff')}` }).join('')}
        ${drop(262, 70, 9)}${drop(320, 40, 11)}${drop(290, 0, 7)}${drop(466, 30, 9)}${drop(148, 30, 8)}${drop(560, 110, 8)}${sparkle(346, 84, 14, '#d6fff6')}${sparkle(250, 14, 12, '#d6fff6')}${sparkle(452, -14, 12, '#d6fff6')}`,
    },
    {
      name: 'face', parent: 'head', box: [168, 98, 268, 176], pivot: NECK,
      svg: shaded(FACE, 'url(#skin)', INK.skin, `
        ${patch('M170 160 C190 226 270 246 420 220 L420 280 L160 280Z', '#8d66c8', 0.5, true)}
        ${patch('M176 180 C206 150 256 156 282 184 C304 154 366 146 424 172 C400 214 344 226 306 208 C290 200 276 200 262 208 C226 222 190 212 176 180Z', '#6a34a0', 0.55, true)}
        ${patch('M340 112 C390 122 420 160 422 200 C404 164 376 136 340 112Z', '#fff', 0.8, true)}
        ${[[380, 146, 5], [396, 160, 3.5], [366, 134, 3.5], [214, 150, 4], [226, 138, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#a86cc4" opacity=".65"/>`).join('')}
        ${nib([368, 126], [398, 138], [408, 168], 3.6, '#fff', 0.95)}
        ${nib([262, 212], [266, 208], [271, 212], 2.4, INK.skin, 0.8)}${nib([288, 212], [293, 208], [298, 212], 2.4, INK.skin, 0.8)}
        <path d="M283 128 C290 138 293 144 293 150 A9 9 0 0 1 274 150 C274 144 277 138 283 128Z" fill="#6df2e2" stroke="#2a8fae" stroke-width="3"/>
        ${nib([258, 132], [262, 146], [256, 160], 2.6, '#38bccb')}${nib([310, 131], [306, 146], [312, 159], 2.6, '#38bccb')}`, LINE),
    },
    { name: 'eyes', parent: 'face', box: [164, 138, 256, 104], pivot: LOOK, svg: eyes([EYE_L, EYE_R], `${slit(223, 190, 4, 10)}${slit(336, 190, 5, 11)}${LASHES}`) },
    { name: 'eyesHurt', parent: 'face', hidden: true, box: [164, 138, 256, 104], pivot: LOOK, svg: `${nib([204, 176], [232, 184], [254, 194], 5, INK.eye)}${nib([254, 194], [232, 196], [208, 204], 5, INK.eye)}${nib([378, 172], [340, 182], [312, 194], 5, INK.eye)}${nib([312, 194], [340, 197], [374, 206], 5, INK.eye)}` },
    { name: 'mouth', parent: 'face', box: [190, 200, 204, 56], pivot: [286, 230], svg: `${nib([212, 224], [286, 248], [373, 212], 3.6, INK.skin)}${nib([364, 208], [374, 208], [377, 219], 2.8, INK.skin)}` },
    { name: 'mouthHurt', parent: 'face', hidden: true, box: [190, 200, 204, 60], pivot: [286, 230], svg: shaded('M246 244 C256 220 318 214 338 236 C322 232 312 242 292 238 C276 236 262 238 246 244Z', '#5c1a5c', INK.skin, '', 4.5) },
    {
      name: 'water', box: [70, 430, 550, 154], pivot: GROUND,
      svg: `${shaded(WATER, 'url(#water)', INK.water, `
        ${patch('M110 520 C180 548 260 530 320 538 C400 548 480 524 590 536 L590 580 L110 580Z', '#2478c0', 0.4)}
        ${nib([134, 512], [132, 484], [168, 482], 5, '#fff', 0.9)}${nib([240, 508], [264, 509], [290, 524], 4, '#fff', 0.85)}${nib([348, 507], [384, 501], [424, 521], 4.5, '#fff', 0.9)}${nib([478, 496], [502, 468], [544, 473], 4.5, '#fff', 0.9)}
        ${nib([150, 500], [150, 532], [214, 524], 4, '#1f7fc0', 0.7)}${nib([510, 492], [500, 532], [560, 536], 4, '#1f7fc0', 0.7)}${nib([300, 534], [360, 516], [420, 536], 3.5, '#1f7fc0', 0.45)}
        ${nib([196, 548], [240, 538], [300, 550], 3, '#d8fbff', 0.8)}${nib([390, 547], [440, 538], [500, 543], 3, '#d8fbff', 0.8)}
        ${[[226, 520, 5], [242, 530, 3.5], [452, 520, 5], [466, 532, 3.5], [330, 524, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e6fffb" opacity=".85"/>`).join('')}`, LINE)}
        ${drop(94, 474, 8, -20)}${drop(78, 508, 5, -30)}`,
    },
  ],
}
