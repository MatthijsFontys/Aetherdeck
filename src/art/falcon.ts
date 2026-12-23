import { light, outline } from './mage'
import { nib, patch, radial, shaded, softFilter, type Part, type RigArt } from './rig'

// A falcon made of storm: slate and violet feathers with lightning in them. Light comes from the
// upper right, shadows fall to the lower left. The gold only sits in the wings, beak, eyes and talons.

const COAT = '#2a2560'
const STORM = '#352c7c'
const SKY = '#c3d6ff'
const SILVER = '#4a5188'
const SHADE = '#a3add8'
const BAR = '#4d5490'
const AMBER = '#7c4708'
const BOLT = '#ffc62e'
const HOT = '#fff8cf'

type Point = [number, number]
/** Start, angle in degrees, length and half the width. */
type Quill = [x: number, y: number, angle: number, length: number, width: number]

const say = ([x, y]: Point) => `${x.toFixed(1)},${y.toFixed(1)}`

/** A narrow, pointed feather. `at` finds a spot on it: how far along, and how far to the side. */
function quill([x, y, angle, length, width]: Quill, bend = 0) {
  const a = (angle * Math.PI) / 180
  const at = (t: number, side = 0): Point => {
    const off = bend * t * t + side
    return [x + Math.cos(a) * length * t - Math.sin(a) * off, y + Math.sin(a) * length * t + Math.cos(a) * off]
  }
  const steps: Point[] = [[0, 0.35], [0.3, 0.85], [0.6, 1], [0.82, 0.78]]
  const d = outline([
    ...steps.map(([t, w], i) => say(at(t, -w * width)) + (i ? '' : '!')),
    `${say(at(1))}!`,
    ...steps.reverse().map(([t, w], i) => say(at(t, w * width)) + (i === 3 ? '!' : '')),
  ].join(' '))
  return { d, at }
}

/** Zigzag that starts in a point and gets thinner towards its end. */
function zigzag(points: Point[], width: number): string {
  const last = points.length - 1
  const normal = (i: number): Point => {
    const [a, b] = [points[Math.min(last - 1, Math.max(0, i))], points[Math.min(last, Math.max(1, i + 1))]]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return [(a[1] - b[1]) / len, (b[0] - a[0]) / len]
  }
  const edge = (side: number) => points.map(([x, y], i) => {
    const [n, m] = [normal(i - 1), normal(i)]
    // Sharp corners keep the bolt equally thick on both sides of the turn.
    const reach = Math.min(1.1, 1 / Math.max(0.3, 1 + n[0] * m[0] + n[1] * m[1]))
    const w = i ? side * width * (1 - i / last) ** 0.6 * reach : 0
    return say([x + (n[0] + m[0]) * w, y + (n[1] + m[1]) * w])
  })
  return `M${[...edge(1), ...edge(-1).reverse()].join('L')}Z`
}

const bolt = (points: Point[], width: number) => `
  <path d="${zigzag(points, width * 2.4)}" fill="#ffdc6e" opacity=".55" filter="url(#soft)"/>
  <path d="${zigzag(points, width)}" fill="${BOLT}" stroke="${BOLT}" stroke-width="2" stroke-linejoin="round"/>
  <path d="${zigzag(points, width * 0.45)}" fill="${HOT}"/>`

/** The same bolt when the falcon is about to dive. */
const blaze = (points: Point[], width: number) => `
  <path d="${zigzag(points, width * 4)}" fill="#ffb52e" stroke="#ffb52e" stroke-width="12" stroke-linejoin="round" opacity=".4" filter="url(#soft)"/>
  <path d="${zigzag(points, width * 1.5)}" fill="#ffd84a" stroke="#ffd84a" stroke-width="5" stroke-linejoin="round"/>
  <path d="${zigzag(points, width)}" fill="#fff" stroke="#fffbe0" stroke-width="2" stroke-linejoin="round"/>`

const spark = (x: number, y: number, r: number, color = HOT) => `
  <circle cx="${x}" cy="${y}" r="${r * 1.5}" fill="url(#shine)"/>
  <path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 -10 Q1 -1.6 7 0 Q1 1.6 0 10 Q-1 1.6 -7 0 Q-1 -1.6 0 -10Z" fill="${color}"/>`

// ---------------------------------------------------------------- wings

/** A bolt that follows a feather, on the side that the next feather leaves free. */
const veins = (q: ReturnType<typeof quill>, reach: number, width: number): Point[] =>
  ([[0.12, 0.3], [0.38, -0.05], [0.41, 0.6], [0.63, 0.05], [0.66, 0.62], [0.84, 0.1], [0.86, 0.4], [1, 0]] as Point[]).map(([t, side]) => q.at(t * reach, side * width))

interface Wing {
  bend: number
  /** Both from the trailing edge to the leading edge. */
  secondaries: Quill[]
  primaries: Quill[]
  arm: string
  shade: string
  /** Small feathers on top of the arm, along the leading edge. */
  cap: string
  gleam: string
  coverts: [Point, Point, Point][]
  bolt: Point[]
}

const flight = (w: Wing, list: Quill[], paint: string, vein: (i: number) => boolean) => list.map((f, i) => {
  const [x, y, angle, length, width] = f
  const a = (angle * Math.PI) / 180
  const q = quill(f, w.bend)
  // The feather itself is gold; the dark blade on top of it leaves a bright rim free.
  const blade = quill([x + Math.sin(a) * 6, y - Math.cos(a) * 6, angle, length - 18, width], w.bend)
  return shaded(q.d, 'url(#edge)', COAT, `
    ${shaded(blade.d, `url(#${paint})`, 'none', patch(quill([x + Math.sin(a) * width, y - Math.cos(a) * width, angle, length * 1.05, width], w.bend).d, STORM, 0.5))}
    ${vein(i) ? bolt(veins(q, 0.9, width), 5) : nib(q.at(0.3, width * 0.3), q.at(0.6, width * 0.35), q.at(0.88, width * 0.1), 2, SKY, 0.5)}`)
}).join('')

const armSvg = (w: Wing, paint: string) => `
  ${shaded(w.arm, `url(#${paint})`, COAT, `
    ${patch(w.shade, STORM, 0.5)}
    ${w.coverts.map(([a, b, c]) => nib(a, b, c, 3.6, SKY, 0.65)).join('')}`)}
  ${shaded(w.cap, `url(#${paint}Cap)`, COAT, `${patch(w.gleam, SKY, 0.5, true)}${bolt(w.bolt, 8)}`)}`

const NEAR: Wing = {
  bend: -26,
  secondaries: [
    [410, 418, 42, 128, 22], [428, 398, 33, 154, 23], [444, 374, 24, 180, 24], [458, 348, 16, 204, 24], [470, 320, 8, 224, 24], [480, 292, 1, 244, 24],
  ],
  primaries: [
    [492, 262, -5, 268, 24], [494, 244, -12, 298, 24], [494, 230, -19, 334, 25], [492, 218, -26, 372, 25], [488, 208, -31, 418, 25], [482, 200, -37, 444, 23],
  ],
  arm: outline('334,420! 336,360 366,290 410,226 456,184 500,168 548,180! 544,200 580,216! 556,230 578,260! 548,266 562,302! 530,304 538,344! 506,340 506,384! 478,376 472,416! 446,404 430,444! 404,430 376,450 348,446'),
  shade: outline('330,470! 350,330 500,160! 552,196 538,238! 512,240 512,284! 484,280 480,316! 454,306 450,344! 426,336 420,372! 398,368 394,410! 376,408 370,470!'),
  cap: outline('334,420! 336,360 366,290 410,226 456,184 500,168 534,176! 526,194 542,210! 518,216 520,240! 496,240 492,268! 470,264 464,298! 440,290 434,326! 412,318 406,354! 386,350 384,392! 366,392 362,424! 348,426 340,440!'),
  gleam: outline('400,250 456,190 530,166 540,196 490,204 440,244'),
  coverts: [[[524, 236], [544, 236], [558, 224]], [[508, 276], [530, 278], [548, 268]], [[484, 318], [506, 322], [522, 310]], [[454, 358], [476, 364], [492, 352]], [[414, 398], [436, 406], [452, 394]]],
  bolt: [[352, 408], [380, 318], [394, 330], [424, 254], [438, 266], [476, 204], [486, 212], [530, 182]],
}

const FAR: Wing = {
  bend: 16,
  secondaries: [[392, 330, 2, 90, 20], [396, 296, -8, 110, 20], [398, 262, -18, 128, 21], [398, 232, -28, 144, 21], [396, 204, -38, 160, 21]],
  primaries: [
    [392, 182, -48, 178, 21], [384, 172, -59, 198, 21], [374, 164, -70, 220, 21], [364, 158, -82, 240, 21], [352, 156, -94, 252, 19],
  ],
  arm: outline('330,390! 312,330 308,260 314,196 330,150 356,128 388,132! 386,148 412,152! 402,166 428,178! 410,190 432,212! 412,220 430,248! 408,254 422,286! 400,290 410,326! 390,330 392,390!'),
  shade: outline('300,400! 330,240 360,190! 356,220 384,214! 370,244 392,254! 372,276 390,300! 368,320 376,400!'),
  cap: outline('330,390! 312,330 308,260 314,196 330,150 356,128 380,132! 374,146 392,158! 374,166 388,186! 368,192 378,218! 358,222 366,250! 348,256 354,284! 338,290 344,390!'),
  gleam: outline('350,136 372,130 380,140 362,146'),
  coverts: [[[392, 184], [404, 184], [412, 174]], [[386, 218], [402, 222], [414, 212]], [[376, 252], [394, 258], [408, 248]]],
  bolt: [[326, 330], [320, 260], [332, 266], [328, 210], [342, 214], [346, 170], [356, 172], [372, 136]],
}

/** Loose lightning that jumps along the edge of a wing. */
const arc = (points: Point[]) => bolt(points, 5)
const glow = (w: Wing, list: Quill[]) => list.map((f) => blaze(veins(quill(f, w.bend), 0.95, f[4]), 5)).join('')

// ---------------------------------------------------------------- body

const BODY = outline('214,300! 194,340 190,392 208,446 246,498 296,538 346,564 392,578 420,600! 434,588 452,612! 464,594 486,608! 490,588 516,584! 504,560 506,536 494,496 460,430 410,364 340,300!')
const BREAST = outline('200,290! 170,380 180,470 280,560 380,610 440,630! 446,594 418,576! 424,556 396,538! 402,512 362,500! 368,476 334,462! 346,432 316,414! 334,390 330,350 330,300!')

/** Rows of dark bars that follow the round chest from the throat to the tail. */
const bars = [[2, 2], [3, 3], [4, 3], [5, 3], [6, 3], [7, 2]].map(([row, count]) =>
  Array.from({ length: count }, (_, i): string => {
    const u = row * 34
    const v = (i - (count - 1) / 2) * 46
    const x = 232 + u * 0.76 - v * 0.62
    const y = 378 + u * 0.7 + v * 0.72
    return nib([x + 14, y - 15], [x + 7, y + 6], [x - 15, y + 15], 5.5, BAR)
  }).join('')).join('')

const TAIL: Quill[] = [[446, 564, 44, 168, 18], [472, 540, 14, 196, 18], [454, 560, 37, 214, 19], [468, 546, 20, 236, 19], [460, 554, 28, 258, 21]]

/** A foot that points to the right: three toes spread to grab, one below, all with curved nails. */
const toe = (angle: number, length: number, curl: 1 | -1) => {
  const y = (v: number) => v * curl
  return `<g transform="rotate(${angle})">
    ${shaded(outline(`${length - 8},${y(-8)}! ${length + 12},${y(-9)} ${length + 26},${y(3)} ${length + 29},${y(23)}! ${length + 17},${y(12)} ${length + 6},${y(9)} ${length - 8},${y(8)}!`), 'url(#nail)', AMBER, '', 5)}
    ${shaded(outline(`-6,0 2,${y(-11)} ${length * 0.5},${y(-14)} ${length},${y(-12)} ${length + 7},${y(0)} ${length},${y(11)} ${length * 0.55},${y(7)} 2,${y(10)}`), 'url(#gold)', AMBER, `${patch(`M-10 ${y(2)} L${length + 10} ${y(2)} L${length + 10} ${y(20)} L-10 ${y(20)}Z`, '#e8851a', 0.6)}${nib([4, y(-5)], [length * 0.5, y(-10)], [length - 2, y(-6)], 2.6, HOT, 0.9)}`, 5)}
  </g>`
}

const leg = (x: number, y: number, turn: number) => `
  <g transform="translate(${x} ${y}) rotate(${turn})">
    <g transform="translate(108 0)">${toe(122, 26, -1)}${toe(-50, 46, 1)}${toe(46, 48, -1)}</g>
    ${shaded(outline('50,-13! 80,-12 106,-17 120,-8 122,6 108,17 80,12 50,13!'), 'url(#gold)', AMBER, `${nib([76, -12], [82, 0], [76, 12], 2.4, AMBER, 0.75)}${nib([90, -13], [96, 0], [90, 13], 2.4, AMBER, 0.75)}`, 5)}
    <g transform="translate(108 0)">${toe(-2, 52, 1)}</g>
    ${shaded(outline('-50,-44! 0,-40 40,-26 76,-20! 64,-10 80,0! 62,6 72,20! 40,26 0,38 -50,40!'), 'url(#thigh)', SILVER, `
      ${patch(`M-60 0 C0 4 40 0 90 6 L90 60 L-60 60Z`, SHADE, 0.7)}
      ${nib([18, -22], [26, -14], [18, -4], 4.5, BAR)}${nib([20, 4], [28, 12], [18, 22], 4.5, BAR)}${nib([44, -14], [52, -6], [46, 4], 4.5, BAR)}`)}
  </g>`

// ---------------------------------------------------------------- head

const HEAD = outline('152,276! 146,252 158,226 184,204 220,192 256,192! 306,170 360,152 414,118! 384,166 350,196! 390,190 438,196! 400,216 352,228! 386,238 420,262! 388,258 364,266! 368,300 378,342! 334,334 318,362! 300,330 292,296 278,264! 262,290 230,296 200,290 170,290!')
const THROAT = outline('150,280! 200,262 290,250! 312,300 306,340! 316,352 316,384! 294,368 280,396! 264,370 242,386! 232,358 206,362! 176,340 160,316!')
const STRIPE = outline('198,274! 206,304 196,326 214,356! 234,334 242,304 262,274!')
const lowerBeak = shaded(outline('196,290! 164,300 140,305 132,311! 140,322 158,327 174,322 188,310!'), 'url(#gold)', AMBER, patch('M100 316 L200 310 L200 340 L100 340Z', '#c4700f', 0.5), 5)
const EYE = 'M204 262 C222 252 240 246 258 244 C258 262 246 279 228 279 C214 279 206 272 204 262Z'
const FAR_EYE = 'M156 252 C163 254 170 258 175 264 C171 271 164 272 160 268 C156 264 155 258 156 252Z'

const hidden = (part: Part): Part => ({ ...part, hidden: true })

export const falconArt: RigArt = {
  textureScale: 0.45,
  origin: [330, 780],
  defs: [
    softFilter(7),
    light('back', [300, 520, 440, 380], [[0, '#4a5296'], [0.5, '#6578b4'], [1, '#90a6da']]),
    light('hood', [180, 330, 400, 130], [[0, '#3f4488'], [0.5, '#5665ac'], [1, '#97a4ea']]),
    light('blade', [470, 440, 800, -40], [[0, '#4f4596'], [0.5, '#6b52b8'], [1, '#a070ea']]),
    light('arm', [350, 430, 560, 180], [[0, '#4b5298'], [0.5, '#6276b4'], [1, '#88a0d8']]),
    light('armCap', [340, 420, 530, 170], [[0, '#5c64a6'], [0.5, '#8493cc'], [1, '#bccaf2']]),
    light('bladeFar', [380, 320, 420, -80], [[0, '#4a3f8c'], [0.5, '#6450ae'], [1, '#9468dc']]),
    light('armFar', [310, 380, 420, 140], [[0, '#443f86'], [1, '#6266ae']]),
    light('armFarCap', [310, 380, 390, 130], [[0, '#4a4a90'], [1, '#6f78be']]),
    light('edge', [240, 400, 700, 0], [[0, '#ffb52a'], [0.6, '#ffd24a'], [1, '#fff0a0']]),
    light('tail', [470, 540, 640, 660], [[0, '#626aae'], [1, '#8468cc']]),
    light('breast', [230, 560, 340, 360], [[0, '#c3cbec'], [0.5, '#e9eefc'], [1, '#ffffff']]),
    light('gold', [-10, 0, 60, 0], [[0, '#f59f22'], [0.6, '#ffc436'], [1, '#ffe07a']]),
    light('thigh', [0, 40, 0, -40], [[0, '#c3cbec'], [0.6, '#eef2fd'], [1, '#ffffff']]),
    light('beak', [120, 330, 170, 250], [[0, '#f0931c'], [0.5, '#ffc136'], [1, '#ffe88c']]),
    light('nail', [40, 0, 80, 0], [[0, '#fff0b8'], [0.5, '#ffd66a'], [1, '#e08a22']]),
    light('eye', [0, 246, 0, 280], [[0, '#ffa81a'], [0.5, '#ffd83e'], [1, '#fffac0']]),
    radial('shine', [[0, '#ffe27a', 0.8], [1, '#ffd24a', 0]]),
  ].join(''),
  parts: [
    { name: 'wingL', box: [330, 100, 240, 290], pivot: [350, 356], svg: flight(FAR, FAR.secondaries, 'bladeFar', () => false) },
    { name: 'wingTipL', parent: 'wingL', box: [300, -120, 260, 340], pivot: [372, 176], svg: flight(FAR, FAR.primaries, 'bladeFar', (i) => i % 2 === 0) },
    { name: 'wingArmL', parent: 'wingL', box: [290, 110, 160, 296], pivot: [350, 356], svg: armSvg(FAR, 'armFar') },
    {
      name: 'tail', box: [420, 490, 300, 230], pivot: [474, 546],
      svg: TAIL.map((f) => {
        const q = quill(f, 8)
        const band = (t: number, w: number, color: string) => `<path d="M${q.at(t, -34)} Q${q.at(t + 0.12, 0)} ${q.at(t, 34)} L${q.at(t + w, 34)} Q${q.at(t + w + 0.12, 0)} ${q.at(t + w, -34)}Z" fill="${color}"/>`
        return shaded(q.d, 'url(#tail)', COAT, `${[0.28, 0.46, 0.64].map((t) => band(t, 0.075, STORM)).join('')}${band(0.83, 0.4, BOLT)}${nib(q.at(0.2, 2), q.at(0.5, 3), q.at(0.82, 0), 2, SKY, 0.5)}`)
      }).join(''),
    },
    { name: 'talons', box: [60, 420, 350, 310], pivot: [320, 510], svg: `${leg(262, 490, 146)}${leg(334, 530, 124)}` },
    {
      name: 'body', box: [160, 270, 370, 350], pivot: [350, 420],
      svg: shaded(BODY, 'url(#back)', COAT, `
        ${shaded(BREAST, 'url(#breast)', SILVER, `
          ${patch('M160 300 L214 300 C196 380 220 450 300 510 C350 546 420 566 500 580 L500 640 L160 640Z', SHADE, 0.6)}
          ${bars}`, 5)}`),
    },
    { name: 'wingR', parent: 'body', box: [380, 240, 380, 290], pivot: [382, 392], svg: flight(NEAR, NEAR.secondaries, 'blade', () => false) },
    { name: 'wingTipR', parent: 'wingR', box: [450, -130, 440, 430], pivot: [492, 226], svg: flight(NEAR, NEAR.primaries, 'blade', (i) => i % 2 === 1) },
    { name: 'wingArmR', parent: 'wingR', box: [316, 150, 290, 316], pivot: [382, 392], svg: armSvg(NEAR, 'arm') },
    {
      name: 'head', parent: 'body', box: [130, 100, 330, 310], pivot: [262, 318],
      svg: `
        ${shaded(THROAT, 'url(#breast)', SILVER, `
          ${patch('M130 296 C170 336 230 322 262 334 C286 342 304 330 330 344 L330 420 L130 400Z', SHADE, 0.6)}
          <path d="${STRIPE}" fill="url(#hood)" stroke="${COAT}" stroke-width="5"/>`, 5)}
        ${shaded(HEAD, 'url(#hood)', COAT, `
          ${patch('M150 300 C200 262 250 270 286 236 C320 222 350 214 440 206 L420 400 L150 400Z', STORM, 0.45)}
          ${nib([200, 206], [232, 197], [262, 202], 5, SKY, 0.85)}${nib([296, 186], [340, 176], [384, 146], 4.5, SKY, 0.85)}${nib([320, 210], [362, 202], [404, 200], 3.5, SKY, 0.6)}`)}`,
    },
    { name: 'mouth', parent: 'head', box: [100, 284, 110, 60], pivot: [190, 312], svg: lowerBeak },
    { name: 'mouthHurt', parent: 'head', hidden: true, box: [90, 270, 120, 120], pivot: [190, 312], svg: `<path d="M196 300 L134 304 L144 336 L192 326Z" fill="#8a2850" stroke="${AMBER}" stroke-width="5" stroke-linejoin="round"/><g transform="rotate(-20 192 312)">${lowerBeak}</g>` },
    {
      name: 'beak', parent: 'head', box: [80, 240, 130, 110], pivot: [190, 290],
      svg: shaded(outline('182,264! 162,254 140,261 123,280 117,302 124,328! 132,315 142,309 160,308 178,306 198,298! 201,282 196,269'), 'url(#beak)', AMBER, `
        ${patch('M100 300 C126 306 134 294 154 298 C172 300 190 294 210 286 L210 340 L90 345Z', '#d9780f', 0.6)}
        ${nib([128, 284], [142, 264], [168, 266], 4, HOT, 0.95)}${nib([166, 282], [173, 276], [181, 282], 3.5, AMBER, 0.9)}`, 5),
    },
    {
      name: 'eyes', parent: 'head', box: [140, 226, 140, 70], pivot: [222, 266],
      svg: `
        <path d="${EYE}" fill="none" stroke="#ffb52e" stroke-width="14" stroke-linejoin="round"/>
        ${shaded(EYE, 'url(#eye)', '#2a1440', '<ellipse cx="229" cy="263" rx="7.5" ry="13" fill="#2a1440"/><circle cx="234" cy="257" r="4" fill="#fff"/>', 5)}
        ${shaded(FAR_EYE, 'url(#eye)', '#2a1440', '<ellipse cx="164" cy="262" rx="3.6" ry="8" fill="#2a1440"/>', 5)}`,
    },
    {
      name: 'eyesHurt', parent: 'head', hidden: true, box: [140, 230, 140, 66], pivot: [222, 266],
      svg: `<g fill="none" stroke="#ffd83e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M250 250 L212 266 L248 278"/><path stroke="#2a1440" stroke-width="6" d="M154 254 L172 264 L157 271"/></g>`,
    },
    {
      name: 'brow', parent: 'head', box: [136, 216, 150, 60], pivot: [222, 250],
      svg: `${shaded(outline('192,266! 206,250 236,234 270,226! 266,240 240,248 210,262!'), '#8fa0e4', COAT, '', 5)}${shaded(outline('182,266! 170,250 156,238! 154,248 164,258!'), '#5f70b8', COAT, '', 4)}`,
    },
    { name: 'sparksL', parent: 'wingTipL', box: [240, -130, 320, 170], pivot: [372, 0], svg: `${spark(296, -84, 16)}${spark(500, -22, 12)}` },
    { name: 'sparks', parent: 'wingTipR', box: [720, -120, 190, 360], pivot: [812, 0], svg: `${spark(858, -50, 20)}${spark(836, 82, 14)}${spark(784, 196, 10)}` },
    hidden({ name: 'chargeL', parent: 'wingL', box: [280, 100, 130, 270], pivot: [350, 356], svg: blaze(FAR.bolt, 8) }),
    hidden({ name: 'chargeTipL', parent: 'wingTipL', box: [270, -130, 310, 350], pivot: [372, 176], svg: `${glow(FAR, FAR.primaries)}${arc([[314, 60], [296, 24], [312, 18], [292, -22], [306, -30], [292, -70]])}` }),
    hidden({ name: 'charge', parent: 'wingR', box: [310, 130, 270, 320], pivot: [382, 392], svg: blaze(NEAR.bolt, 8) }),
    hidden({ name: 'chargeTip', parent: 'wingTipR', box: [450, -140, 460, 440], pivot: [492, 226], svg: `${glow(NEAR, NEAR.primaries)}${arc([[640, 20], [664, -24], [676, -8], [704, -62], [716, -46], [744, -92]])}${arc([[796, 226], [812, 194], [802, 172], [838, 156], [832, 134], [866, 116]])}` }),
  ],
}
