import { beside, dot, follow, glow, run, sheen, sparkle, tube, type Bead, type Point } from './jellyfish'
import { light, outline } from './mage'
import { nib, patch, radial, shaded, softFilter, type RigArt } from './rig'

// Daisy heals, Rose fights. Daisy is all open round petals, Rose is all points.
// Light comes from the upper right, shadows fall to the lower left. Both face left.

const LINE = 6

/** Colours of one material: outline, shadow, and the vein or fold that catches light. */
interface Tone { fill: string; ink: string; shade: string; glint: string; /** How strong the shadow is. */ dim?: number; line?: number }

interface Shape {
  /** Width at the base, compared to the widest spot. */
  base?: number
  /** Where along the leaf it is widest. */
  peak?: number
  /** Below 1 gives a round end, above 1 a long point. */
  point?: number
}

/** Beads along a bent line that swell like a leaf or a petal. */
function blade(from: Point, bend: Point, to: Point, wide: number, { base = 0.3, peak = 0.45, point = 1 }: Shape = {}): Bead[] {
  return Array.from({ length: 31 }, (_, i): Bead => {
    const t = 1 - (1 - i / 30) ** 1.7 // more points near the tip, so that round ends stay round
    const at = (k: 0 | 1) => (1 - t) ** 2 * from[k] + 2 * t * (1 - t) * bend[k] + t * t * to[k]
    const swell = t < peak ? base + (1 - base) * Math.sin((Math.PI / 2) * (t / peak)) : Math.max(0, Math.cos((Math.PI / 2) * ((t - peak) / (1 - peak)))) ** point
    return [at(0), at(1), wide * swell]
  })
}
const contour = (spots: Bead[]) => `M${run(beside(spots, 1))} L${run(beside(spots, -1).reverse())}Z`
/** The part of a leaf between its middle and one edge. */
const half = (spots: Bead[], side: 1 | -1, from = 0) => `M${run(beside(spots, side * 1.3))} L${run(beside(spots, side * from).reverse())}Z`

interface Leaf extends Shape { /** Side that lies in the shadow. */ dark?: 1 | -1; veins?: boolean; extra?: string }

function leaf(from: Point, bend: Point, to: Point, wide: number, tone: Tone, { dark = 1, veins = true, extra = '', ...shape }: Leaf = {}): string {
  const spots = blade(from, bend, to, wide, shape)
  const mid = (i: number): Point => [spots[i][0], spots[i][1]]
  const ribs = veins ? [5, 9].map((i) => nib(mid(i), beside(spots, -dark * 0.4)[i + 2], beside(spots, -dark * 0.75)[i + 4], 1.6, tone.shade, 0.55)).join('') : ''
  return shaded(contour(spots), tone.fill, tone.ink, `${patch(half(spots, dark), tone.shade, tone.dim ?? 0.5)}${ribs}${nib(mid(1), mid(8), mid(17), 2.2, tone.shade, 0.8)}
    ${sheen(spots.filter((_, i) => i % 3 === 0), 0.3, 0.8, -dark * 0.62, 2.4, tone.glint, 0.8)}${extra}`, tone.line ?? LINE)
}

/** Slender stem limb. */
function limb(beads: Bead[], tone: Tone, dark: 1 | -1, extra = ''): string {
  const d = `${tube(beads)} A${beads[0][2]} ${beads[0][2]} 0 0 0 ${run(beside(follow(beads), 1).slice(0, 1))}Z`
  return shaded(d, tone.fill, tone.ink, `${patch(half(follow(beads), dark, 0.05), tone.shade, 0.5)}${sheen(beads, 0.2, 0.8, -dark * 0.5, 1.8, tone.glint, 0.75)}${extra}`, LINE)
}

const eye = (d: string, iris: Point, rx: number, ry: number, white: string, inkIris: string, shadow: string) => shaded(outline(d), white, 'none', `
  <ellipse cx="${iris[0]}" cy="${iris[1]}" rx="${rx}" ry="${ry}" fill="url(#iris)" stroke="${inkIris}" stroke-width="2"/><ellipse cx="${iris[0]}" cy="${iris[1]}" rx="${rx * 0.42}" ry="${ry * 0.5}" fill="${inkIris}"/>
  ${shadow}<circle cx="${iris[0] + rx * 0.4}" cy="${iris[1] - ry * 0.3}" r="2.4" fill="#fff"/>`)

// ---------------------------------------------------------------- Daisy

const D = {
  stem: { fill: 'url(#stem)', ink: '#1d5c50', shade: '#37977c', glint: '#f2ffdc' },
  leaf: { fill: 'url(#leaf)', ink: '#1c5a44', shade: '#1f8262', glint: '#e2ffa8' },
  petal: { fill: 'url(#petal)', ink: '#66669c', shade: '#bcc5f0', glint: '#ffffff', dim: 0.32, line: 5 },
  back: { fill: '#d3daf6', ink: '#66669c', shade: '#a3addf', glint: '#eef1ff', line: 5 },
} satisfies Record<string, Tone>

const daisyDefs = [
  softFilter(7),
  light('stem', [190, 0, 290, 0], [[0, '#5fc197'], [0.5, '#8fe0a8'], [1, '#c8f5b4']]),
  light('leaf', [130, 430, 340, 260], [[0, '#2f9f70'], [0.5, '#5cc872'], [1, '#b4ec74']]),
  light('petal', [130, 440, 330, 20], [[0, '#f1f3fe'], [0.4, '#ffffff'], [1, '#fffdf4']]),
  light('gold', [180, 180, 270, 90], [[0, '#f7a72e'], [0.45, '#ffcf45'], [1, '#fff092']]),
  '<radialGradient id="cup" gradientUnits="userSpaceOnUse" cx="230" cy="138" r="100"><stop offset="0.5" stop-color="#9ba5e0" stop-opacity=".7"/><stop offset="0.8" stop-color="#a9b2e4" stop-opacity="0"/></radialGradient>',
  radial('iris', [[0, '#a6f0cc'], [0.5, '#37a88a'], [1, '#17605e']], 'cx="0.5" cy="0.85" r="0.85"'),
  radial('halo', [[0, '#fffff0', 1], [0.35, '#f4ffae', 0.8], [0.65, '#c8ff8a', 0.35], [1, '#b4ff8a', 0]]),
  radial('drop', [[0, '#ffffff'], [0.4, '#f8ffb0'], [0.75, '#c2f25c'], [1, '#6fd05a']], 'cx="0.6" cy="0.55" r="0.6"'),
].join('')

const LONG = [1, 0.95, 1.03, 0.97, 1.02, 0.94, 1.01, 0.98]

/** Ring of petals. She turns to the left, so the petals on that side look shorter. */
function crown(count: number, turn: number, long: number, wide: number, tone: Tone): string {
  return Array.from({ length: count }, (_, i) => {
    const a = turn + (i / count) * Math.PI * 2
    const [cos, sin] = [Math.cos(a), Math.sin(a)]
    const reach = long * LONG[i % 8] * (1 + cos * 0.08)
    // The sides hang down a little.
    const at = (r: number, sag: number): Point => [236 + cos * r, 134 + sin * r + Math.abs(cos) * sag * (cos < 0 ? 0.8 : 1)]
    const away = (1 - (cos * 0.7 - sin * 0.7)) / 2
    return leaf(at(24, 0), at(reach * 0.6, -3), at(reach, 9), wide, tone, {
      base: 0.4, peak: 0.68, point: 0.5, veins: false, dark: cos * 0.7 + sin * 0.7 > 0 ? 1 : -1,
      extra: `${patch('M80 0 H400 V300 H80Z', tone.shade, away * 0.16)}<circle cx="230" cy="138" r="100" fill="url(#cup)"/>`,
    })
  }).join('')
}

const HEART = outline(Array.from({ length: 36 }, (_, i) => {
  const a = (i / 36) * Math.PI * 2
  const r = 56 + (i % 2 ? 0.8 : -0.8)
  return `${(228 + Math.cos(a) * r * 0.97).toFixed(1)},${(138 + Math.sin(a) * r).toFixed(1)}`
}).join(' '))
const seeds = (r: number, count: number, size: number) => Array.from({ length: count }, (_, i) => {
  const a = (i / count) * Math.PI * 2 + r
  // None where the far eye comes close to the edge.
  if (Math.cos(a) < -0.86) return ''
  return `<circle cx="${(228 + Math.cos(a) * r * 0.97).toFixed(1)}" cy="${(138 + Math.sin(a) * r).toFixed(1)}" r="${size}"/>`
}).join('')

/** Long petals that hang from the waist, spread around it. */
const hang = (spread: number, count: number, half: number, top: number, hem: number, sag: number, wide: number, tone: Tone, shape: Leaf = {}) =>
  Array.from({ length: count }, (_, i) => i).sort((a, b) => Math.abs(b - (count - 1) / 2) - Math.abs(a - (count - 1) / 2)).map((i) => {
    const a = -spread + (2 * spread * i) / (count - 1)
    const x = 241 + half * Math.sin(a)
    return leaf([241 + 20 * Math.sin(a), top], [241 + half * 0.75 * Math.sin(a), top + (hem - top) * 0.35], [x, hem + sag * Math.cos(a)], wide * (0.72 + 0.28 * Math.cos(a)), tone, { base: 0.45, peak: 0.68, point: 0.55, ...shape })
  }).join('')

export const daisyArt: RigArt = {
  textureScale: 0.5,
  origin: [244, 560],
  defs: daisyDefs,
  parts: [
    { name: 'skirtBack', box: [120, 320, 244, 140], pivot: [241, 346], svg: hang(1.1, 6, 92, 340, 404, 34, 27, D.back) },
    {
      // She stands on the near leg; the other one rests on its toe, like a dancer's.
      name: 'legs', box: [150, 360, 160, 212], pivot: [244, 380],
      svg: `
        ${limb([[224, 380, 14], [210, 438, 12], [204, 486, 9], [196, 530, 7.5]], D.stem, 1)}
        ${shaded(outline('184,504! 197,515 212,502! 214,526 205,545 188,557 162,562! 175,545 183,526'), 'url(#leaf)', D.leaf.ink, `${patch('M180 500 L196 514 C196 540 184 552 160 564 L160 520Z', D.leaf.shade, 0.5)}${nib([210, 520], [206, 542], [186, 553], 2.4, D.leaf.glint, 0.8)}`, LINE)}
        ${limb([[258, 380, 14], [262, 440, 12], [264, 490, 9], [264, 538, 8]], D.stem, 1)}
        ${shaded(outline('250,508! 263,516 279,505! 281,530 280,551 268,558 242,558 212,558! 234,546 248,532'), 'url(#leaf)', D.leaf.ink, `${patch('M206 548 C236 549 262 548 290 540 V570 H206Z', D.leaf.shade, 0.5)}${nib([264, 518], [262, 542], [230, 553], 2, D.leaf.shade, 0.8)}`, LINE)}`,
    },
    {
      name: 'body', box: [186, 210, 110, 170], pivot: [241, 370],
      svg: `
        ${shaded(outline('230,218! 230,254 206,266 200,282 212,302 222,330 214,368! 268,368! 260,330 268,302 282,282 274,266 252,254 252,218!'), 'url(#stem)', D.stem.ink, `
          ${patch('M190 210 H226 C222 280 226 330 232 370 H190Z', D.stem.shade, 0.4)}${patch('M190 210 H300 V256 C270 276 226 276 190 262Z', D.stem.shade, 0.55)}`, LINE)}
        ${leaf([272, 268], [262, 310], [222, 342], 17, D.leaf, { base: 0.8, peak: 0.3 })}${leaf([210, 268], [220, 310], [260, 344], 17, D.leaf, { base: 0.8, peak: 0.3 })}`,
    },
    {
      name: 'skirt', parent: 'body', box: [120, 316, 244, 160], pivot: [241, 340],
      svg: `${hang(1.2, 7, 98, 338, 396, 46, 27, D.petal, { veins: false })}${hang(1.05, 5, 70, 334, 366, 28, 19, D.leaf, { point: 0.8 })}
        ${shaded(outline('218,330! 241,337 264,330! 267,345! 241,352 215,345!'), 'url(#leaf)', D.leaf.ink, nib([221, 337], [241, 344], [261, 337], 2.4, D.leaf.glint, 0.9), LINE)}`,
    },
    {
      name: 'glow', parent: 'body', box: [46, 208, 160, 162], pivot: [126, 290],
      svg: `<g transform="translate(0 -7)">${glow(126, 296, 78, 'halo')}
        ${shaded(outline('128,258! 134,276 148,292 150,308 140,322 126,326 112,322 102,308 104,292 120,276'), 'url(#drop)', '#3f8f3a', `${patch('M98 296 C104 318 124 322 146 314 L140 332 H96Z', '#4fb84e', 0.5)}${nib([140, 294], [144, 306], [138, 314], 3, '#fff')}<ellipse cx="117" cy="296" rx="5" ry="8" fill="#fff" transform="rotate(24 117 296)"/>`, 5)}
        ${sparkle(82, 262, 11, '#fffbd0')}${sparkle(168, 250, 13, '#fffbd0')}${dot(98, 244, 3)}${dot(156, 278, 2.6)}</g>`,
    },
    {
      name: 'armL', parent: 'body', box: [62, 232, 186, 144], pivot: [212, 278],
      svg: `${leaf([152, 338], [98, 352], [82, 290], 15, D.leaf, { dark: -1 })}${limb([[218, 272, 11], [196, 306, 10], [172, 334, 9], [146, 340, 8]], D.stem, 1)}${leaf([232, 260], [204, 256], [178, 306], 19, D.leaf, { base: 0.7, peak: 0.35, dark: 1 })}`,
    },
    {
      name: 'armR', parent: 'body', box: [74, 232, 246, 154], pivot: [270, 278],
      svg: `${limb([[264, 272, 11], [276, 316, 10], [236, 344, 9.5], [184, 346, 8]], D.stem, 1)}${leaf([192, 342], [138, 372], [98, 318], 17, D.leaf, { dark: -1 })}${leaf([250, 260], [282, 256], [304, 308], 19, D.leaf, { base: 0.7, peak: 0.35, dark: 1 })}`,
    },
    { name: 'head', parent: 'body', box: [90, -10, 300, 290], pivot: [240, 236], svg: crown(13, 0.24, 112, 21, D.back) },
    { name: 'petals', parent: 'head', box: [90, -10, 300, 290], pivot: [236, 136], svg: crown(13, 0, 124, 24, D.petal) },
    {
      name: 'face', parent: 'head', box: [160, 70, 136, 136], pivot: [228, 138],
      svg: `${shaded(HEART, 'url(#gold)', '#8a4a1c', `
          ${patch('M160 130 C176 190 236 206 280 168 L290 210 H160Z', '#e88a24', 0.5)}
          <g fill="#d9791c" opacity=".75">${seeds(48.5, 26, 2.2)}</g>
          ${nib([246, 84], [270, 98], [280, 126], 3, '#fffbd8', 0.9)}`, LINE)}
        ${nib([184, 122], [196, 114], [210, 114], 2, '#a8581c')}${nib([232, 112], [248, 109], [264, 118], 2, '#a8581c')}
        ${nib([212, 152], [208, 157], [213, 158], 1.6, '#c06a1c', 0.8)}`,
    },
    { name: 'mouth', parent: 'head', box: [198, 160, 48, 28], pivot: [221, 173], svg: `${nib([209, 169], [221, 178], [234, 168], 2.4, '#8a3f1c')}${nib([217, 180], [222, 182], [227, 179], 1.4, '#c06a1c', 0.7)}` },
    { name: 'mouthHurt', parent: 'head', hidden: true, box: [198, 160, 48, 28], pivot: [221, 173], svg: nib([208, 177], [221, 167], [235, 176], 3, '#8a3f1c') },
    {
      name: 'eyes', parent: 'head', box: [172, 118, 104, 44], pivot: [224, 140],
      svg: `${eye('186,142! 191,132 203,130 213,140! 210,149 201,154.5 191,151!', [197, 141], 7.5, 10.5, '#fffdf4', '#164a4c', patch('M180 120 H270 V137 C250 131 200 131 180 139Z', '#3f6a6a', 0.3))}
        ${eye('230,140! 238,130 251,128 262,139! 258,149 247,155 235,151!', [242, 141], 9, 11, '#fffdf4', '#164a4c', patch('M180 120 H270 V135 C258 131 240 131 226 139Z', '#3f6a6a', 0.3))}
        <path d="M181 145 C186 129 205 122 217 141 C207 132 196 131 188 140Z M226 142 C236 125 256 121 271 141 C262 137 258 131 248 131 C239 131 232 135 226 142Z" fill="#5a2a1c" stroke="#5a2a1c" stroke-width="1.4" stroke-linejoin="round"/>`,
    },
    {
      name: 'eyesHurt', parent: 'head', hidden: true, box: [172, 118, 104, 44], pivot: [224, 140],
      svg: `${nib([183, 148], [200, 147], [214, 134], 5, '#5a2a1c')}${nib([266, 147], [246, 146], [230, 134], 5.4, '#5a2a1c')}${nib([192, 156], [204, 154], [213, 146], 2, '#a8581c')}${nib([256, 156], [243, 154], [233, 146], 2, '#a8581c')}`,
    },
  ],
}

// ---------------------------------------------------------------- Rose

const R = {
  stem: { fill: 'url(#stem)', ink: '#123f42', shade: '#17595a', glint: '#c8f29a' },
  leaf: { fill: 'url(#leaf)', ink: '#123f42', shade: '#125054', glint: '#c4f08a' },
  petal: { fill: 'url(#petal)', ink: '#5e0c30', shade: '#96123f', glint: '#ffb39c' },
  back: { fill: 'url(#deep)', ink: '#5e0c30', shade: '#6e0c38', glint: '#e8506a' },
} satisfies Record<string, Tone>

const roseDefs = [
  softFilter(7),
  light('stem', [180, 0, 330, 0], [[0, '#22776a'], [0.5, '#369a6c'], [1, '#7ec867']]),
  light('leaf', [150, 460, 400, 240], [[0, '#1d6f62'], [0.5, '#2f966a'], [1, '#86cf66']]),
  light('petal', [170, 200, 330, 20], [[0, '#c4183f'], [0.5, '#ec3049'], [1, '#ff6f5c']]),
  light('coat', [180, 460, 400, 240], [[0, '#b8163f'], [0.5, '#e22c48'], [1, '#ff6a5a']]),
  light('deep', [170, 200, 350, 20], [[0, '#8c1040'], [0.5, '#ad1642'], [1, '#d4304c']]),
  light('boot', [120, 600, 400, 480], [[0, '#8c1640'], [0.5, '#a81c46'], [1, '#d23a50']]),
  light('skin', [200, 190, 290, 90], [[0, '#f6b4ae'], [0.5, '#ffd6c8'], [1, '#fff0e0']]),
  light('thorn', [104, 0, -100, 0], [[0, '#dc3f58'], [0.2, '#ff9a78'], [0.45, '#ffe0b0'], [1, '#fffdf0']]),
  radial('iris', [[0, '#d8ff8a'], [0.5, '#4fbf5a'], [1, '#126a4c']], 'cx="0.5" cy="0.85" r="0.85"'),
].join('')

const SPIKE: Leaf = { base: 0.5, peak: 0.35, point: 1.3 }

/** Thorn that grows out of a stem at (x, y), pointing in a direction in degrees. */
const spike = (x: number, y: number, turn: number, long = 30) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})">${shaded(`M-4 -10 Q${long * 0.35} -6 ${long} 2 Q${long * 0.4} 5 -4 10Z`, '#ff9a6e', R.petal.ink, patch(`M-4 1 L${long} 2 L-4 12Z`, '#c4284a', 0.6), 4.5)}</g>`

export const roseArt: RigArt = {
  textureScale: 0.5,
  origin: [262, 600],
  defs: roseDefs,
  parts: [
    {
      name: 'skirtBack', box: [170, 300, 280, 190], pivot: [262, 326],
      svg: [[[210, 460], [226, 390]], [[270, 474], [262, 400]], [[340, 462], [314, 390]], [[412, 430], [352, 372]]].map(([to, bend]) => leaf([262, 322], bend as Point, to as Point, 26, { ...R.back, fill: '#8c1040' }, { ...SPIKE, veins: false })).join(''),
    },
    {
      name: 'legs', box: [80, 300, 360, 312], pivot: [262, 330],
      svg: `
        ${spike(330, 412, -36)}${spike(330, 470, 150, 26)}${limb([[274, 330, 16], [306, 390, 14.5], [334, 440, 11.5], [352, 490, 9.5], [368, 552, 8]], R.stem, 1)}
        ${shaded(outline('340,488! 356,504 376,482! 378,520 388,556 424,592! 396,598 364,597 354,588 358,562 352,530'), 'url(#boot)', R.petal.ink, `${patch('M336 490 L356 510 C366 560 360 580 440 588 V606 H330Z', '#5a1030', 0.5)}${nib([368, 500], [366, 552], [402, 586], 2.4, '#ff8f86', 0.7)}`, LINE)}
        ${spike(188, 410, 196)}${spike(186, 466, 8, 26)}${limb([[250, 330, 16], [212, 382, 14.5], [186, 424, 12.5], [178, 480, 9.5], [178, 552, 8]], R.stem, 1)}
        ${shaded(outline('158,484! 177,502 198,480! 190,520 190,558 195,586 187,597 154,597 126,595 92,583! 128,579 157,562 166,530'), 'url(#boot)', R.petal.ink, `${patch('M90 586 C140 588 170 584 210 572 V606 H90Z', '#5a1030', 0.5)}${nib([184, 502], [180, 560], [150, 582], 2.4, '#ff8f86', 0.7)}`, LINE)}`,
    },
    {
      name: 'body', box: [194, 176, 126, 180], pivot: [262, 336],
      svg: `
        ${shaded(outline('243,184! 242,216 214,228 206,246 222,272 236,304 230,346! 294,346! 284,304 292,272 306,246 298,228 268,216 267,184!'), 'url(#stem)', R.stem.ink, patch('M190 180 H320 V222 C280 240 230 240 190 228Z', R.stem.shade, 0.6), LINE)}
        ${shaded(outline('210,240! 232,240 254,258! 280,240 303,238! 296,272 286,306 290,340! 262,348 232,340! 236,306 222,274'), 'url(#coat)', R.petal.ink, `
          ${patch('M200 236 L236 240 C236 280 248 320 246 352 H220Z', R.petal.shade, 0.5)}${nib([254, 260], [262, 300], [258, 344], 2.6, R.petal.shade, 0.9)}${nib([294, 250], [286, 280], [278, 306], 2.6, R.petal.glint, 0.8)}`, LINE)}`,
    },
    {
      name: 'skirt', parent: 'body', box: [160, 290, 290, 170], pivot: [262, 322],
      svg: `
        ${[[[392, 414], [346, 350], 24], [[320, 436], [304, 370], 26], [[196, 414], [222, 360], 22]].map(([to, bend, w]) => leaf([262, 318], bend as Point, to as Point, w as number, { ...R.petal, fill: 'url(#coat)' }, { ...SPIKE, veins: false })).join('')}
        ${[[[430, 366], [350, 322], 18], [[356, 404], [316, 350], 20], [[176, 372], [220, 334], 17], [[228, 414], [242, 360], 18], [[286, 420], [272, 362], 20]].map(([to, bend, w]) => leaf([262, 316], bend as Point, to as Point, w as number, R.leaf, SPIKE)).join('')}
        ${shaded(outline('232,306! 262,316 290,306! 296,322 292,332! 262,340 230,332! 226,322'), '#ffc85e', R.petal.ink, `${patch('M222 304 H244 C240 316 242 330 248 342 H222Z M222 332 Q262 340 300 330 V344 H222Z', '#d9702c', 0.55)}${nib([240, 316], [264, 326], [287, 314], 2.4, '#fff8d0', 0.95)}${nib([244, 326], [264, 333], [286, 326], 1.6, '#b0541c', 0.7)}`, LINE)}`,
    },
    {
      name: 'armR', parent: 'body', box: [246, 70, 224, 212], pivot: [298, 244],
      svg: `${spike(382, 218, 30)}${limb([[296, 238, 11], [338, 250, 11], [382, 224, 9.5], [388, 158, 7.5]], R.stem, 1)}
        ${leaf([388, 172], [382, 126], [402, 90], 9, R.leaf, { dark: -1, veins: false })}${leaf([388, 174], [396, 120], [436, 106], 9.5, R.leaf, { dark: 1, veins: false })}${leaf([387, 176], [406, 134], [450, 146], 9.5, R.leaf, { dark: 1, veins: false })}
        ${leaf([266, 232], [320, 204], [366, 250], 24, R.leaf, { ...SPIKE, base: 0.7, dark: 1 })}`,
    },
    {
      name: 'armL', parent: 'body', box: [96, 186, 172, 156], pivot: [216, 246],
      svg: `${spike(182, 296, 112)}${limb([[216, 238, 11], [198, 284, 11], [162, 297, 9.5], [118, 278, 8]], R.stem, 1)}${leaf([248, 232], [196, 204], [150, 254], 24, R.leaf, { ...SPIKE, base: 0.7, dark: -1 })}`,
    },
    {
      name: 'rapier', parent: 'armL', box: [-118, 190, 270, 136], pivot: [128, 279],
      svg: `
        ${leaf([106, 275], [2, 248], [-108, 219], 11.5, { fill: 'url(#thorn)', ink: '#7a1c3a', shade: '#ec7a5a', glint: '#ffffff', line: 4.5, dim: 0.45 }, { base: 1, peak: 0.02, point: 0.75, veins: false, dark: -1 })}
        ${leaf([112, 284], [86, 252], [104, 214], 10, R.leaf, { ...SPIKE, veins: false })}${leaf([110, 272], [76, 288], [86, 318], 10, R.leaf, { ...SPIKE, veins: false })}
        ${shaded(outline('106,262 124,255 139,266 141,284 128,297 108,295'), 'url(#leaf)', R.stem.ink, `${patch('M96 284 H146 V300 H96Z', R.stem.shade, 0.5)}${nib([118, 262], [132, 264], [135, 278], 2.4, R.stem.glint, 0.8)}`, LINE)}
        ${[264, 275.5, 287].map((y) => shaded(`M112 ${y - 6} C96 ${y - 8} 90 ${y - 4} 91 ${y} C92 ${y + 6} 104 ${y + 6} 112 ${y + 5} Q118 ${y} 112 ${y - 6}Z`, 'url(#leaf)', R.stem.ink, nib([96, y - 2], [104, y - 4], [111, y - 2], 1.6, R.stem.glint, 0.8), 4)).join('')}`,
    },
    {
      name: 'head', parent: 'body', box: [122, -10, 272, 260], pivot: [256, 206],
      svg: `
        ${[[[168, 206], [206, 214]], [[206, 236], [226, 210]], [[306, 234], [284, 210]], [[348, 202], [308, 212]]].map(([to, bend]) => leaf([254, 180], bend as Point, to as Point, 15, R.leaf, SPIKE)).join('')}
        ${['250,120! 200,98 180,62 188,20! 216,30 242,50 258,90', '256,120! 262,60 292,28 330,8! 338,44 330,82 300,118', '290,184! 330,162 350,122 380,92! 383,136 364,180 306,206', '240,190! 196,160 164,128 136,102! 132,146 148,184 204,206'].map((d, i) => shaded(outline(d), 'url(#deep)', R.back.ink, `
          ${patch(['M170 10 L190 20 C190 70 220 100 260 120 H170Z', 'M260 120 C290 90 326 60 330 8 L250 20Z', 'M290 184 C340 170 372 130 380 92 L280 100Z', 'M130 90 L136 102 C150 150 176 180 224 196 L130 210Z'][i], R.back.shade, 0.5)}`, LINE)).join('')}
        <path d="M180 80 H322 C326 130 296 180 250 207 C204 180 174 130 180 80Z" fill="#7a1038"/>
        ${shaded(outline('197,120 206,92 248,80 286,92 296,122 286,160 264,188 248,199! 226,184 204,156'), 'url(#skin)', '#8a2a44', `${patch('M190 80 H300 V112 C270 98 222 104 194 134Z', '#d9687a', 0.55)}${patch('M190 130 C206 166 226 186 252 203 L196 210Z', '#e58a90', 0.55)}`, 4)}
        ${nib([230, 152], [225, 158], [231, 159], 1.6, '#c8606a', 0.9)}`,
    },
    { name: 'mouth', parent: 'head', box: [212, 160, 56, 30], pivot: [240, 174], svg: nib([226, 173], [239, 180], [256, 168], 2.6, '#8a1c3c') },
    { name: 'mouthHurt', parent: 'head', hidden: true, box: [212, 160, 56, 30], pivot: [240, 174], svg: `${shaded(outline('229,175! 240,169 253,171! 250,178 238,180!'), '#fff1e8', '#8a1c3c', '', 2.4)}` },
    {
      name: 'eyes', parent: 'head', box: [198, 112, 96, 48], pivot: [242, 138],
      svg: `${eye('210,130! 220,130 230,135 236,144! 226,149 216,146!', [222, 138], 6.5, 9, '#fff8f0', '#0f3f3c', '')}
        ${eye('248,145! 256,135 268,129 282,128! 276,144 264,150!', [263, 138], 8, 9.5, '#fff8f0', '#0f3f3c', '')}
        <path d="M205 125 C218 125 231 132 239 147 C228 136 219 133 210 132Z M244 148 C254 131 268 124 289 121 L281 130 C268 131 256 136 244 148Z" fill="#54102c" stroke="#54102c" stroke-width="2" stroke-linejoin="round"/>`,
    },
    {
      name: 'eyesHurt', parent: 'head', hidden: true, box: [198, 112, 96, 48], pivot: [242, 138],
      svg: `${eye('248,145! 260,139 270,136 282,134! 274,146 262,149!', [264, 142], 7, 7, '#fff8f0', '#0f3f3c', '')}<path d="M245 146 C256 136 270 131 288 126 L282 135 C268 137 257 140 248 147Z M202 126 C214 130 228 136 238 146 C224 147 210 142 202 126Z" fill="#54102c" stroke="#54102c" stroke-width="2" stroke-linejoin="round"/>${nib([208, 146], [220, 152], [236, 151], 2, '#c04a5c')}${nib([252, 154], [264, 155], [276, 149], 1.8, '#c04a5c', 0.8)}`,
    },
    {
      // A half open bud: two petals wrap around the face, the rest curl into a spiral on top.
      name: 'petals', parent: 'head', box: [130, -26, 250, 250], pivot: [254, 200],
      svg: `
        ${shaded(outline('250,210! 288,198 326,168 346,128 352,98 360,58! 330,62 304,74 288,96! 299,122 292,158 274,186'), 'url(#petal)', R.petal.ink, `${patch('M250 214 C290 180 306 150 296 90 L310 86 C322 146 304 186 256 216Z', R.petal.shade, 0.6)}${patch('M360 58 C338 68 324 78 316 92 L300 84 L320 50Z', R.petal.glint, 0.5)}${nib([344, 90], [340, 140], [304, 178], 4, R.petal.glint, 0.8)}`, LINE)}
        ${shaded(outline('250,210! 218,198 184,168 166,128 161,100 148,62! 178,64 202,76 212,96! 200,122 206,156 226,184'), 'url(#petal)', R.petal.ink, `${patch('M250 214 C196 190 172 140 148 62 L130 210Z', R.petal.shade, 0.5)}${patch('M148 62 C176 74 194 86 204 112 L220 96 L190 50Z', R.petal.glint, 0.3)}`, LINE)}
        ${shaded(outline('196,92! 194,56 218,22 250,-14! 288,14 314,52 310,92! 256,70'), 'url(#petal)', R.petal.ink, `${patch('M190 96 C190 56 230 40 250 -14 L180 0Z', R.petal.shade, 0.5)}${nib([268, 8], [298, 34], [304, 66], 4, R.petal.glint, 0.8)}`, LINE)}
        ${shaded(outline('218,84! 212,50 232,22 262,12! 292,22 306,50 298,86! 258,92'), 'url(#petal)', R.petal.ink, `${patch('M206 90 C214 40 240 30 264 10 L200 10Z', R.petal.shade, 0.5)}${nib([276, 22], [298, 40], [297, 68], 3.4, R.petal.glint, 0.85)}`, 5)}
        ${shaded(outline('230,84! 222,58 240,34 268,34! 256,46 250,62 262,88!'), 'url(#petal)', R.petal.ink, patch('M222 90 L220 40 H250 C236 54 238 74 250 90Z', R.petal.shade, 0.45), 5)}
        ${shaded(outline('268,34! 288,42 294,62 284,86! 262,92 244,84! 266,80 276,62'), 'url(#petal)', R.petal.ink, nib([276, 42], [290, 54], [284, 74], 3, R.petal.glint, 0.8), 5)}
        ${shaded(outline('268,34! 276,50 274,72 256,82 242,72 246,50'), 'url(#deep)', R.petal.ink, nib([252, 70], [250, 52], [264, 46], 2.6, '#ff6a70', 0.9), 5)}
        ${shaded(outline('308,108! 318,80 306,54! 288,72 256,80 226,72 202,52! 194,86 190,138! 210,108 242,92 278,92'), 'url(#petal)', R.petal.ink, `${patch('M186 142 C198 100 240 82 312 100 V142Z', R.petal.shade, 0.5)}${patch('M202 52 L226 72 L256 80 L288 72 L306 54 L304 70 L286 84 L254 90 L222 82 L200 64Z', R.petal.glint, 0.4)}`, LINE)}`,
    },
  ],
}
