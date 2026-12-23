import { light, outline } from './mage'
import { gradient, nib, patch, radial, shaded, softFilter, type Part, type RigArt } from './rig'

// Light comes from the upper right, shadows fall to the lower left. The fur is plum and never black,
// and the cream stripe runs from the nose over the hair and the back to the tip of the tail.

const INK = { fur: '#300f48', cream: '#5a3474', silk: '#0f4462', gold: '#6d3f14', glass: '#3d2a6e', lash: '#24093f' }
const FUR = { shade: '#38125a', glint: '#dba6f7' }
const CREAM = '#c9acd6'

type Point = [number, number]
const n = (v: number) => v.toFixed(1)

/** Smooth line through points. Gives the spot at `t` (0 to 1), moved `side` units to the left of the line. */
function curve(points: Point[]) {
  const last = points.length - 1
  const on = (t: number): Point => {
    const i = Math.min(Math.max(Math.floor(t * last), 0), last - 1)
    const u = t * last - i
    const [a, b, c, d] = [-1, 0, 1, 2].map((k) => points[Math.min(Math.max(i + k, 0), last)])
    const mix = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3)
    return [mix(0), mix(1)]
  }
  return (t: number, side = 0): Point => {
    const [p, a, b] = [on(t), on(Math.max(t - 0.01, 0)), on(Math.min(t + 0.01, 1))]
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return [p[0] + ((b[1] - a[1]) / len) * side, p[1] - ((b[0] - a[0]) / len) * side]
  }
}
type Curve = ReturnType<typeof curve>

/** Shape along a curve from spots of [t, side]. A third value makes a corner. */
const along = (c: Curve, spots: [number, number, 1?][]) =>
  outline(spots.map(([t, side, corner]) => `${c(t, side).map(n).join(',')}${corner ? '!' : ''}`).join(' '))

/** Band along a curve, between two edges that may change on the way. */
const band = (c: Curve, from: number, to: number, a: (t: number) => number, b: (t: number) => number, steps = 12) => {
  const ts = Array.from({ length: steps + 1 }, (_, i) => from + ((to - from) * i) / steps)
  return along(c, [...ts.map((t, i): [number, number, 1?] => (i % steps ? [t, a(t)] : [t, a(t), 1])), ...ts.reverse().map((t, i): [number, number, 1?] => (i % steps ? [t, b(t)] : [t, b(t), 1]))])
}

// ---------------------------------------------------------------- tail

const SPINE = curve([[384, 574], [476, 588], [552, 522], [566, 420], [528, 322], [482, 232], [474, 138], [510, 62], [584, 36], [640, 108]])
/** Half the width of the plume. */
const plume = (t: number) => 23 + 54 * Math.sin(Math.min(t / 0.45, 1) * Math.PI * 0.5) - 77 * Math.max(0, (t - 0.45) / 0.55) ** 2.6
/** Tufts that point to the tip of the tail, along one side. */
const tufts = (tips: number[], side: 1 | -1): [number, number, 1?][] =>
  tips.flatMap((t, i): [number, number, 1?][] => {
    const start = i ? tips[i - 1] : 0.18
    const at = (u: number, k: number): [number, number] => [start + (t - start) * u, plume(start + (t - start) * u) * k * side]
    return [at(0.3, 1), at(0.68, 1.06), [...at(1, 1.12), 1], [t - 0.012, plume(t) * side * 0.98], [t - 0.026, plume(t) * side * 0.9, 1]]
  })

const TUFTS = { left: [0.39, 0.55, 0.67, 0.78], right: [0.3, 0.42, 0.57, 0.71] }
/** Where the edge is still smooth, before the first tufts. */
const BASE = [0.05, 0.1, 0.15]
const PLUME = along(SPINE, [[0, 23, 1], ...BASE.map((t): [number, number] => [t, plume(t)]), ...tufts(TUFTS.left, 1), [0.85, 42], [0.92, 25], [0.97, 9], [1, 0, 1], [0.96, -9], [0.91, -22], [0.85, -38], ...tufts(TUFTS.right, -1).reverse(), ...BASE.map((t): [number, number] => [t, -plume(t)]).reverse(), [0, -23, 1]])
const STRIPE = along(SPINE, [
  [0, 9, 1], [0.12, 14], [0.25, 26], [0.4, 31], [0.55, 30], [0.68, 28], [0.77, 34], [0.86, 70, 1], [1, 60, 1], [1, -60, 1], [0.86, -70, 1], [0.77, -32], [0.68, -26], [0.55, -28], [0.4, -28], [0.25, -25], [0.12, -14], [0, -9, 1],
])

const flow = (t1: number, t2: number, side: number, w: number, color: string, o = 0.7) => nib(SPINE(t1, side), SPINE((t1 + t2) / 2, side * 1.06), SPINE(t2, side), w, color, o)
/** Crease that runs from the notch of a tuft into the fur. */
const crease = (t: number, side: number) => nib(SPINE(t - 0.026, plume(t) * side * 0.9), SPINE(t - 0.06, plume(t) * side * 0.84), SPINE(t - 0.09, plume(t) * side * 0.62), 3.5, INK.fur, 0.55)

const TAIL = shaded(PLUME, 'url(#tail)', INK.fur, `
  ${patch(band(SPINE, 0, 0.92, (t) => plume(t) * 1.4, (t) => plume(t) * 0.52, 16), FUR.shade, 0.5)}
  ${TUFTS.left.map((t) => crease(t, 1)).join('')}${TUFTS.right.map((t) => crease(t, -1)).join('')}
  ${flow(0.27, 0.42, -54, 4, FUR.glint)}${flow(0.6, 0.74, -44, 4, FUR.glint)}
  ${shaded(STRIPE, 'url(#cream)', INK.cream, `
    ${patch(band(SPINE, 0, 0.84, () => 44, (t) => 14 + 30 * Math.max(0, (t - 0.55) / 0.29), 16), CREAM, 0.6)}
    ${flow(0.3, 0.46, -8, 3, CREAM, 0.9)}${flow(0.56, 0.7, 2, 3, CREAM, 0.9)}${flow(0.8, 0.95, -6, 3.5, CREAM, 0.9)}`, 4)}`, 6)

/**
 * The tail is one drawing, cut straight across at this joint. The edges slide along themselves when the
 * tip turns, so the cut never shows. A soft mask, because a clip path leaves a thin line on the cream.
 */
const CUT = 0.475
const cutTail = (id: string, from: number, to: number) => {
  const [a, b] = [SPINE(CUT, 500), SPINE(CUT, -500)]
  const at = (p: Point, d: number) => `${n(p[0] + ((b[1] - a[1]) / 1000) * d)} ${n(p[1] + ((a[0] - b[0]) / 1000) * d)}`
  return `<filter id="feather" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1600" height="1600"><feGaussianBlur stdDeviation="2"/></filter>
    <mask id="${id}" maskUnits="userSpaceOnUse" x="300" y="-60" width="400" height="760"><path d="M${at(a, from)} L${at(b, from)} L${at(b, to)} L${at(a, to)}Z" fill="#fff" filter="url(#feather)"/></mask><g mask="url(#${id})">${TAIL}</g>`
}

// ---------------------------------------------------------------- scent

/** Curl of mist: thin at both ends, with a violet edge so it stays visible on the green of the meadow. */
function wisp(points: Point[], w: number, core = 0.2) {
  const c = curve(points)
  const fat = (k: number) => (t: number) => (w * Math.sin(Math.PI * t ** 0.8) ** 0.8 + 0.6) * k
  const shape = (k: number, from = 0, to = 1) => band(c, from, to, fat(k), (t) => -fat(k)(t), 36)
  return `<path d="${shape(1.4)}" fill="#7a22d8" opacity=".8" filter="url(#mist)"/><path d="${shape(1)}" fill="url(#scent)" stroke="#7a3fc8" stroke-width="3.5" stroke-opacity=".8" filter="url(#haze)"/><path d="${shape(core, 0.04, 0.95)}" fill="#fdffdc" opacity=".9" filter="url(#haze)"/>`
}
const mote = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#mote)"/>`

// ---------------------------------------------------------------- body

const BACK = outline('300,388! 352,384 392,410 414,440! 406,446 420,480! 412,488 424,524! 416,532 428,564! 420,588 384,602 330,600! 300,500')
const TORSO = outline('266,388! 244,418 230,452 236,486 254,516 250,550 258,580 286,600 326,602 370,592 396,564 400,530 398,494 392,452 378,412 352,388!')
const BIB = outline('250,380! 226,420 218,460 230,496 246,524 244,562! 262,546 272,580! 286,550 302,566! 312,532 328,550! 340,510 352,460 346,380!')

/** They lie in front of the bottle and grow out of the paw behind it. */
const FINGERS = [[98, 432], [95, 449], [88, 465]].map(([x, y]) => `M126 ${y - 8.5} L${x} ${y - 8.5} a8.5 8.5 0 0 0 0 17 L126 ${y + 8.5}`)

const leg = (x: number, y: number) => `<g transform="translate(${x} ${y})">
  ${shaded(outline('-32,-84! -36,-52 -21,-28 -22,-8 -46,-4 -60,8 -50,20 -20,23 12,22 18,8 11,-12 20,-44 32,-84!'), 'url(#leg)', INK.fur, `
    ${patch('M-70 6 C-30 4 -9 -6 -7 -28 C-8 -50 -16 -70 -24 -90 L-60 -90 L-70 30 L30 30 L30 16 C0 18 -40 18 -70 6Z', FUR.shade, 0.5)}
    ${nib([-48, 8], [-44, 14], [-46, 22], 2.4, INK.fur)}${nib([-33, 8], [-29, 14], [-31, 23], 2.4, INK.fur)}
    ${nib([12, -44], [8, -22], [6, -8], 3, FUR.glint, 0.6)}`)}</g>`

// ---------------------------------------------------------------- head

const SKULL = outline('216,222 250,208 296,206 336,224 362,258 372,298 388,344! 366,342 372,376! 346,370 340,398! 312,388 276,394 236,386 196,374 164,358 144,340 134,318 144,302 164,295 176,280 184,258 198,236')
const NEAR = 'M238 296 C252 288 280 284 304 286 C304 304 292 318 272 319 C254 319 242 310 238 296Z'
const FAR = 'M183 291 C191 285 203 284 212 289 C211 303 206 311 197 311 C189 310 184 302 183 291Z'

/** The head parts are drawn large and sit a bit smaller on the body. */
const onNeck = (p: Part): Part => {
  const at = (x: number, y: number): Point => [312 + (x - 312) * 0.87, 394 + (y - 392) * 0.87]
  const [x, y, w, h] = p.box
  return { ...p, box: [...at(x, y), w * 0.87, h * 0.87], pivot: at(...p.pivot), svg: `<g transform="translate(312 394) scale(.87) translate(-312 -392)">${p.svg}</g>` }
}

export const skunkArt: RigArt = {
  textureScale: 0.5,
  origin: [320, 670],
  defs: [
    softFilter(9),
    '<filter id="haze" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="1.1"/></filter>',
    '<filter id="mist" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7"/></filter>',
    light('tail', [400, 400, 620, 260], [[0, '#56237f'], [0.5, '#7b33a2'], [1, '#ae55c6']]),
    light('fur', [180, 390, 370, 220], [[0, '#5a2684'], [0.55, '#8037a6'], [1, '#b058c8']]),
    light('torso', [230, 600, 420, 400], [[0, '#501f7a'], [0.55, '#73309a'], [1, '#9846b6']]),
    light('arm', [0, 520, 0, 410], [[0, '#5d2786'], [1, '#9846b6']]),
    light('leg', [-40, 20, 30, -50], [[0, '#501f7a'], [1, '#8238a6']]),
    light('bib', [230, 520, 330, 390], [[0, '#a673cf'], [1, '#d3a6ec']]),
    light('cream', [0, 60, 0, 620], [[0, '#fffdf2'], [1, '#fbe9d2']]),
    light('hair', [200, 270, 330, 150], [[0, '#f0d8dc'], [0.5, '#fff4e2'], [1, '#ffffff']]),
    '<linearGradient id="root" gradientUnits="userSpaceOnUse" x1="0" y1="242" x2="0" y2="262"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="roots" maskUnits="userSpaceOnUse" x="180" y="110" width="240" height="190"><rect x="180" y="110" width="240" height="190" fill="url(#root)"/></mask>',
    light('silk', [230, 500, 340, 390], [[0, '#1b86a8'], [0.5, '#2fb9c4'], [1, '#8af0e0']]),
    gradient('gold', [[0, '#fff0a8'], [0.5, '#ffc23e'], [1, '#d3831e']]),
    radial('eye', [[0, '#fffff0'], [0.5, '#f4f77a'], [1, '#c4dc2c']], 'cx="0.45" cy="0.7" r="0.6"'),
    gradient('brew', [[0, '#f6ffa0'], [0.5, '#c8f03c'], [1, '#7cc424']]),
    gradient('bulb', [[0, '#ff9ac0'], [1, '#c22f78']]),
    gradient('scent', [[0, '#fff56a'], [1, '#c6f02a']]),
    radial('mote', [[0, '#ffffff'], [0.24, '#f6ffb0'], [0.42, '#d2f84a'], [0.56, '#9a3cf0', 0.5], [1, '#9a3cf0', 0]]),
  ].join(''),
  parts: [
    { name: 'tail', box: [366, 230, 290, 420], pivot: [396, 574], svg: cutTail('low', -700, 12) },
    { name: 'tailTip', parent: 'tail', box: [366, -30, 300, 460], pivot: SPINE(CUT), svg: cutTail('high', -8, 700) },
    { name: 'legs', box: [204, 540, 210, 140], pivot: [324, 590], svg: leg(366, 640) + leg(286, 646) },
    { name: 'body', box: [280, 370, 170, 256], pivot: [324, 610], svg: shaded(BACK, 'url(#cream)', INK.cream, patch('M280 380 L372 380 C398 440 400 540 380 620 L280 620Z', CREAM, 0.7), 6) },
    {
      name: 'armL', parent: 'body', box: [70, 400, 240, 134], pivot: [270, 446],
      svg: shaded(outline('300,416! 252,424 212,446 184,456 156,440 134,424 104,418 84,434 82,458 98,472 124,476 146,494 168,511 192,516 218,507 252,494 300,478!'), 'url(#arm)', INK.fur, `
        ${patch('M124 480 C140 470 160 482 190 486 C230 484 260 460 300 454 L300 530 L130 530Z', FUR.shade, 0.5)}${nib([210, 456], [234, 442], [262, 434], 3.5, FUR.glint, 0.6)}`, 6),
    },
    {
      name: 'bottle', parent: 'armL', box: [-56, 288, 220, 202], pivot: [100, 450],
      svg: `
        ${wisp([[30, 356], [6, 350], [-12, 334], [-4, 322], [6, 330]], 6.5)}${mote(12, 370, 8)}${mote(-18, 360, 7)}
        <path d="M54 458 H106 L112 474 H48Z" fill="url(#gold)" stroke="${INK.gold}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M84 356 C120 346 134 362 130 380" fill="none" stroke="${INK.gold}" stroke-width="9"/><path d="M84 356 C120 346 134 362 130 380" fill="none" stroke="#ffd062" stroke-width="3.5"/>
        ${shaded(outline('130,376 146,386 150,402 140,416 126,416 116,404 118,386'), 'url(#bulb)', '#6e1448', nib([132, 382], [144, 388], [144, 402], 3, '#ffe0ec', 0.9), 5)}
        ${shaded(outline('62,384! 98,384! 118,404 122,430 108,456 80,466 52,456 38,430 42,404'), '#eaf4ff', INK.glass, `
          ${patch('M30 412 C60 404 90 420 130 408 L130 480 L30 480Z', 'url(#brew)', 1)}
          <path d="M62 384 L56 430 L80 466 L104 430 L98 384 M38 430 H122" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>
          ${patch('M30 400 L56 430 L80 466 L30 470Z', '#4a9a34', 0.35)}${nib([50, 404], [42, 418], [47, 436], 3.5, '#fff', 0.9)}`, 5)}
        <path d="M60 372 H100 L104 386 H56Z" fill="url(#gold)" stroke="${INK.gold}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M66 344 H92 Q98 344 98 350 V372 H62 V362 H40 V350 H62 Q62 344 66 344Z" fill="url(#gold)" stroke="${INK.gold}" stroke-width="5" stroke-linejoin="round"/>
        <g fill="url(#arm)">${FINGERS.map((d) => `<path d="${d}"/>`).join('')}</g><path d="${FINGERS.join(' ')}" fill="none" stroke="${INK.fur}" stroke-width="5" stroke-linecap="round"/>
        ${[[98, 428], [95, 445], [88, 461]].map(([x, y]) => nib([x, y], [x + 11, y - 3], [x + 23, y - 1], 2, FUR.glint, 0.8)).join('')}`,
    },
    {
      name: 'chest', parent: 'body', box: [214, 374, 206, 256], pivot: [324, 610],
      svg: shaded(TORSO, 'url(#torso)', INK.fur, `
        ${patch(BIB, 'url(#bib)', 1)}
        ${patch('M210 380 H400 V430 C350 450 280 450 210 430Z', FUR.shade, 0.45)}
        ${patch('M210 440 L240 470 C262 520 262 570 300 624 L210 624Z', FUR.shade, 0.4)}
        ${nib([350, 560], [340, 584], [318, 600], 4, FUR.glint, 0.4)}`, 6),
    },
    {
      name: 'armR', parent: 'body', box: [330, 410, 140, 150], pivot: [370, 438],
      svg: shaded(outline('350,424! 378,418 408,440 432,462 450,484 452,500 438,515 410,527 388,542 366,550 346,544 340,530 350,516 374,508 396,494 380,476 356,462 346,444'), 'url(#arm)', INK.fur, `
        ${patch('M330 440 C366 452 392 468 402 488 C420 496 444 490 470 470 L470 560 L330 560 L330 530 C360 530 380 516 396 500Z', FUR.shade, 0.4)}${nib([388, 430], [414, 448], [434, 474], 3.5, FUR.glint, 0.7)}
        ${nib([341, 528], [356, 528], [370, 520], 2.6, INK.fur)}${nib([347, 539], [362, 539], [376, 531], 2.6, INK.fur)}`, 6),
    },
    {
      name: 'cravat', parent: 'body', box: [214, 376, 172, 164], pivot: [296, 420],
      svg: `
        ${shaded(outline('272,418! 244,452 226,490! 236,504 252,500! 260,522 280,512! 294,532 312,512! 328,518 338,498! 352,496 358,480! 336,448 312,416!'), 'url(#silk)', INK.silk, `
          ${nib([276, 436], [262, 470], [252, 498], 4, INK.silk, 0.55)}${nib([290, 436], [286, 474], [280, 510], 4, INK.silk, 0.55)}${nib([302, 436], [312, 470], [312, 510], 4, INK.silk, 0.55)}${nib([314, 436], [330, 462], [338, 496], 4, INK.silk, 0.55)}
          ${nib([318, 448], [334, 466], [344, 486], 3, '#e0fff8', 0.8)}`, 5)}
        ${shaded(outline('274,414! 252,440 240,466! 252,476 264,470! 276,484 290,474! 304,484 316,470! 328,472 336,460! 326,438 308,414!'), 'url(#silk)', INK.silk, `
          ${patch('M230 416 H350 V438 C310 450 270 450 230 442Z', INK.silk, 0.35)}${nib([282, 436], [272, 454], [265, 468], 3, INK.silk, 0.5)}${nib([302, 436], [310, 452], [315, 468], 3, INK.silk, 0.5)}`, 5)}
        ${shaded(outline('258,384 290,406 330,404 368,384 376,406 340,430 296,435 258,420 252,402'), 'url(#silk)', INK.silk, `${patch('M240 380 H390 V400 C340 420 290 420 240 408Z', INK.silk, 0.4)}`, 5)}
        <circle cx="292" cy="424" r="14" fill="url(#gold)" stroke="${INK.gold}" stroke-width="5"/><circle cx="292" cy="424" r="7" fill="#e23a78"/><circle cx="295" cy="421" r="2.5" fill="#fff"/>`,
    },
    ...([
      { name: 'head', parent: 'body', box: [300, 230, 110, 200], pivot: [312, 392], svg: shaded(outline('330,250! 376,270 390,310 400,350! 388,352 396,386! 378,384 376,416! 350,400 320,390!'), 'url(#cream)', INK.cream, patch('M320 240 L372 260 C380 320 376 370 350 410 L320 400Z', CREAM, 0.7), 6) },
      {
        name: 'earL', parent: 'head', box: [150, 152, 100, 112], pivot: [222, 244],
        svg: shaded(outline('206,256! 180,228 166,198 162,164! 196,182 224,206 242,238!'), 'url(#fur)', INK.fur, patch('M204 246 C188 226 176 204 173 182 C200 196 222 214 230 240Z', '#d06aa8', 0.8), 6),
      },
      {
        name: 'earR', parent: 'head', box: [306, 148, 106, 122], pivot: [342, 246],
        svg: shaded(outline('314,232! 330,202 356,180 394,160! 400,194 386,232 360,262!'), 'url(#fur)', INK.fur, patch('M332 234 C342 210 360 192 384 180 C386 206 374 228 356 246Z', '#d06aa8', 0.85), 6),
      },
      {
        name: 'face', parent: 'head', box: [118, 196, 284, 216], pivot: [312, 392],
        svg: `${shaded(SKULL, 'url(#fur)', INK.fur, `
            ${patch('M120 330 C160 350 220 352 270 340 C310 330 350 320 400 330 L400 410 L120 410Z', FUR.shade, 0.4)}
            ${shaded(outline('190,220! 200,240 212,262 219,284 212,302 194,311 160,311! 188,323 212,321 227,307 234,284 240,262 254,240 270,220!'), 'url(#hair)', INK.cream, '', 4.5)}
            ${nib([330, 236], [352, 262], [358, 292], 5, FUR.glint, 0.7)}${nib([344, 330], [352, 344], [364, 352], 3.5, FUR.shade, 0.6)}${nib([320, 356], [326, 368], [338, 376], 3.5, FUR.shade, 0.6)}`, 6)}
          ${nib([240, 270], [270, 250], [306, 262], 5, INK.lash)}${nib([187, 273], [198, 262], [212, 268], 4, INK.lash)}
          ${shaded(outline('134,300 150,296 162,304 158,318 146,328 134,322 128,310'), '#e8649c', '#6e1448', nib([142, 302], [150, 300], [154, 306], 2.6, '#ffe0ec', 0.9), 5)}`,
      },
      {
        // Fades out where it lies on the stripe of the face, so the two are one lock.
        name: 'hair', parent: 'head', box: [184, 116, 230, 180], pivot: [250, 226],
        svg: `<g mask="url(#roots)">${shaded(outline('219,284! 212,262 200,240 200,196 224,160 264,140 312,140 346,160 380,142! 376,172 344,188 362,206! 334,214 306,210 278,218 254,240 240,262 234,284!'), 'url(#hair)', INK.cream, `
          ${patch('M244 262 C246 230 280 198 330 198 L400 206 L400 280 L240 280Z', CREAM, 0.6)}
          ${nib([222, 236], [220, 186], [284, 164], 4, CREAM, 0.9)}${nib([244, 232], [252, 194], [320, 178], 4, CREAM, 0.9)}`, 6)}</g>`,
      },
      {
        name: 'eyes', parent: 'head', box: [164, 268, 160, 66], pivot: [246, 300],
        svg: `<clipPath id="lids"><path d="${NEAR}${FAR}"/></clipPath>
          <path d="${NEAR}${FAR}" fill="url(#eye)"/><g clip-path="url(#lids)"><ellipse cx="262" cy="306" rx="7" ry="14" fill="${INK.lash}"/><ellipse cx="192" cy="302" rx="4.5" ry="11" fill="${INK.lash}"/><circle cx="267" cy="306" r="3.6" fill="#fff"/>
          <path d="M230 280 H310 V298 Q270 296 236 304Z M175 280 H216 V296 Q198 294 178 300Z" fill="#e07ac0"/></g>
          <path d="${NEAR}${FAR}" fill="none" stroke="${INK.lash}" stroke-width="4" stroke-linejoin="round"/>
          ${nib([236, 303], [272, 294], [318, 292], 4, INK.lash)}${nib([181, 299], [198, 293], [215, 296], 3, INK.lash)}`,
      },
      {
        name: 'eyesHurt', parent: 'head', hidden: true, box: [164, 268, 160, 66], pivot: [246, 300],
        svg: `<g fill="none" stroke="${INK.lash}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M300 286 L252 302 L296 318"/><path d="M186 288 L210 300 L188 312"/></g>`,
      },
      {
        name: 'mouth', parent: 'head', box: [146, 316, 140, 56], pivot: [210, 344],
        svg: `<path d="M196 348 L210 350 L204 363Z" fill="#fff" stroke="${INK.lash}" stroke-width="2.5" stroke-linejoin="round"/>${nib([154, 334], [220, 368], [268, 332], 4.5, INK.lash)}${nib([258, 328], [270, 328], [274, 338], 3, INK.lash)}`,
      },
      {
        name: 'mouthHurt', parent: 'head', hidden: true, box: [146, 316, 140, 60], pivot: [210, 344],
        svg: nib([160, 352], [206, 330], [252, 360], 4.5, INK.lash),
      },
    ] satisfies Part[]).map(onNeck),
    {
      name: 'scent1', box: [410, 500, 260, 210], pivot: [540, 620],
      svg: wisp([[440, 652], [510, 664], [584, 640], [610, 584], [576, 544], [530, 554], [520, 592], [546, 612], [568, 594]], 13) + wisp([[520, 676], [580, 672], [626, 640], [640, 600]], 9) + mote(630, 556, 12) + mote(486, 622, 10),
    },
    {
      name: 'scent2', hidden: true, box: [24, 490, 280, 220], pivot: [180, 630],
      svg: wisp([[276, 664], [204, 676], [122, 652], [86, 596], [108, 546], [162, 536], [194, 574], [178, 614], [144, 608], [142, 580]], 16) + wisp([[190, 682], [120, 680], [70, 650], [52, 606]], 10) + mote(206, 530, 13) + mote(74, 540, 11) + mote(226, 618, 9),
    },
    {
      name: 'scent3', hidden: true, box: [370, 60, 320, 350], pivot: [540, 230],
      svg: wisp([[400, 360], [470, 372], [580, 330], [636, 240], [610, 160], [544, 138], [500, 184], [520, 236], [566, 236], [576, 202]], 19) + wisp([[560, 372], [620, 330], [652, 262], [644, 200]], 11) + mote(600, 110, 15) + mote(436, 318, 12) + mote(650, 158, 10),
    },
  ],
}
