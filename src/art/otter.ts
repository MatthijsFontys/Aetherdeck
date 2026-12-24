import { light, outline } from './mage'
import { gradient, nib, patch, radial, shaded, softFilter, type Part, type RigArt } from './rig'

// Light comes from the upper right, shadows fall to the lower left.
// All four potions stand in the same paw, so the game only has to choose which one to show.
const INK = { fur: '#43201f', cream: '#8a5140', cloth: '#0f2c49', brass: '#6b3f1c', leather: '#43241d', paw: '#331a22' }
const FUR = { shade: '#5e2a2b', glint: '#f3bd85' }
const CLOTH = { shade: '#143a60', glint: '#8fe0dc' }
const CREAM = '#c79a72'
const n = (v: number) => v.toFixed(1)

const oval = (x: number, y: number, rx: number, ry = rx) => `M${x - rx} ${y} a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0Z`

/** Brass border along the edge of the coat. The shape itself cuts off the outer half. */
const trim = (d: string, w = 7) =>
  `<g fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="${INK.brass}" stroke-width="${w * 2 + 6}"/><path d="${d}" stroke="#d99a42" stroke-width="${w * 2}"/><path d="${d}" stroke="#ffdf92" stroke-width="${w * 0.8}"/></g>`

const button = (x: number, y: number, r = 9) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#brass)" stroke="${INK.brass}" stroke-width="4"/><circle cx="${n(x + r * 0.25)}" cy="${n(y - r * 0.3)}" r="${n(r * 0.3)}" fill="#fffbe0"/>`

const defs = [
  softFilter(9),
  light('fur', [190, 280, 440, 60], [[0, '#7c3d2d'], [0.5, '#a9623a'], [1, '#d3935a']]),
  light('limb', [330, 690, 440, 540], [[0, '#7c3d2d'], [1, '#b26a3e']]),
  light('far', [200, 690, 320, 540], [[0, '#6a322b'], [1, '#93512f']]),
  light('tail', [470, 690, 600, 540], [[0, '#7a3b2c'], [0.55, '#a65f38'], [1, '#d08f56']]),
  light('cream', [200, 480, 430, 200], [[0, '#e8cc9c'], [0.5, '#fae9c6'], [1, '#fff8e2']]),
  light('coat', [230, 600, 480, 260], [[0, '#1b4d74'], [0.5, '#217a92'], [1, '#35a6ad']]),
  light('lapel', [250, 340, 470, 240], [[0, '#2a86a0'], [1, '#4fbfc0']]),
  light('lining', [200, 480, 520, 640], [[0, '#143a60'], [1, '#1d5a7c']]),
  light('paw', [0, 320, 0, 220], [[0, '#4d2730'], [1, '#7c4540']]),
  gradient('pawR', [[0, '#7c4540'], [1, '#4d2730']]),
  gradient('brass', [[0, '#ffe49a'], [0.5, '#e2a448'], [1, '#a9672a']]),
  gradient('leather', [[0, '#9a6a4e'], [1, '#603c30']]),
  gradient('cork', [[0, '#a96f42'], [1, '#e2b07a']], 'h'),
  radial('nose', [[0, '#8a5a5e'], [0.6, '#4a2630'], [1, '#331a22']], 'cx="0.62" cy="0.25" r="0.75"'),
  light('eye', [0, 128, 0, 166], [[0, '#ffb01e'], [1, '#fff6b8']]),
  gradient('glass', [[0, '#dffbff'], [0.55, '#7fd3e6'], [1, '#3f8fc0']]),
].join('')

// ---------------------------------------------------------------- potions

interface Potion { name: string; ink: string; glow: string; defs: [number, string][]; art: (ink: string) => string }

const cork = (x: number, y: number, w: number) =>
  `<path d="M${x - w * 0.42} ${y + 16} L${x - w / 2} ${y - 6} Q${x} ${y - 12} ${x + w / 2} ${y - 6} L${x + w * 0.42} ${y + 16}Z" fill="url(#cork)" stroke="${INK.brass}" stroke-width="5" stroke-linejoin="round"/>`
const lip = (x: number, y: number, w: number, ink: string, fill: string) =>
  `<rect x="${x - w / 2}" y="${y - 6}" width="${w}" height="12" rx="6" fill="${fill}" stroke="${ink}" stroke-width="5"/>`
const shine = (from: [number, number], bend: [number, number], to: [number, number], w = 6) => nib(from, bend, to, w, '#ffffff', 0.9)
const bubble = (x: number, y: number, r: number, ink: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#f2feff" fill-opacity=".85" stroke="${ink}" stroke-width="3.5"/><path d="M${n(x + r * 0.1)} ${n(y - r * 0.55)} A${n(r * 0.6)} ${n(r * 0.6)} 0 0 1 ${n(x + r * 0.55)} ${n(y - r * 0.05)}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`
const twinkle = (x: number, y: number, r: number, color = '#fffdf0') => `<path transform="translate(${x} ${y}) scale(${r / 10})" d="M0 -10 Q1 -1.6 7 0 Q1 1.6 0 10 Q-1 1.6 -7 0 Q-1 -1.6 0 -10Z" fill="${color}"/>`

const FLASK = 'M78 146 L78 166 C54 172 38 190 38 214 C38 244 62 264 92 264 C122 264 146 244 146 214 C146 190 130 172 106 166 L106 146Z'
const HEART = 'M80 140 L80 164 C62 150 32 160 32 192 C32 226 68 248 92 270 C116 248 152 226 152 192 C152 160 122 150 104 164 L104 140Z'
const MOON = 'M88 140 L88 150 C66 148 46 158 34 178 C62 162 98 176 98 204 C98 230 66 242 34 228 C46 252 72 266 98 264 C132 262 154 236 154 206 C154 180 138 160 114 153 L114 140Z'
const CONE = 'M77 146 L77 176 L36 246 C28 260 34 268 48 268 L136 268 C150 268 156 260 148 246 L107 176 L107 146Z'

const POTIONS: Potion[] = [
  {
    name: 'potionFire', ink: '#7a1626', glow: '#ff8a2a', defs: [[0, '#ffd24a'], [0.45, '#ff7a2a'], [1, '#e02c3a']],
    art: (ink) => `
      ${shaded(outline('74,146! 60,126 66,108 78,96 78,78! 92,86 98,100 106,92! 122,110 124,130 110,146!'), '#ff7a2a', ink, `${patch(outline('82,150! 74,132 82,120 90,106! 98,118 108,122 104,150!'), '#ffe27a', 1)}`)}
      ${shaded(FLASK, 'url(#potion)', ink, `
        ${patch('M30 190 C60 200 60 240 110 270 L30 270Z', '#a8123a', 0.45)}
        ${patch(outline('92,256! 66,248 64,224 76,212 80,194! 94,204 100,216 108,208! 122,228 116,250!'), '#fff0a0', 0.9)}
        ${shine([116, 180], [138, 190], [136, 216])}`, 6)}
      ${lip(92, 146, 42, ink, '#ffb066')}`,
  },
  {
    name: 'potionHeal', ink: '#14552f', glow: '#7dffa0', defs: [[0, '#c9ff8a'], [0.45, '#4fdc6c'], [1, '#12a05a']],
    art: (ink) => `
      ${cork(92, 126, 30)}
      ${shaded(HEART, 'url(#potion)', ink, `
        ${patch('M26 190 C50 190 60 230 100 276 L30 276Z', '#067048', 0.45)}
        <path d="M82 184 h20 v15 h15 v20 h-15 v15 h-20 v-15 h-15 v-20 h15Z" fill="#fbfff0"/>
        ${shine([122, 168], [144, 174], [142, 198])}`, 6)}
      ${lip(92, 143, 38, ink, '#b9f5a8')}`,
  },
  {
    name: 'potionSleep', ink: '#33206e', glow: '#b98aff', defs: [[0, '#e2b0ff'], [0.45, '#9a63ee'], [1, '#5a36c0']],
    art: (ink) => `
      ${cork(101, 124, 32)}
      ${shaded(MOON, 'url(#potion)', ink, `
        ${patch('M36 226 C80 250 110 240 128 214 L150 280 L36 280Z', '#38209a', 0.45)}
        ${twinkle(126, 214, 12)}
        ${shine([120, 168], [146, 182], [142, 210])}`, 6)}
      ${lip(101, 142, 40, ink, '#dcbcff')}
      <path transform="translate(60 202) rotate(-12)" d="M0 -17 L5 -6 L17 -4 L8 4 L10 16 L0 10 L-10 16 L-8 4 L-17 -4 L-5 -6Z" fill="#fff6c0" stroke="#8a5cd8" stroke-width="3" stroke-linejoin="round"/>`,
  },
  {
    name: 'potionCleanse', ink: '#2a6c94', glow: '#d8fdff', defs: [[0, '#ffffff'], [0.45, '#d2f8fb'], [1, '#6fd2e4']],
    art: (ink) => `
      ${bubble(116, 92, 9, ink)}${bubble(70, 100, 7, ink)}
      ${shaded(outline('74,146! 58,140 58,124 72,122 76,108 94,106 104,114 120,116 126,132 112,146!'), '#ffffff', ink, patch('M50 136 C80 144 100 140 130 128 L130 150 L50 150Z', '#a4e2f0', 0.8))}
      ${shaded(CONE, '#f4feff', ink, `
        <path d="M20 214 Q60 204 92 214 T170 212 V280 H20Z" fill="url(#potion)"/><path d="M20 214 Q60 204 92 214 T170 212" fill="none" stroke="#fff" stroke-width="5"/>
        ${patch('M28 240 C60 250 100 262 150 262 L150 280 L20 280Z', '#2f9cc4', 0.4)}
        ${bubble(74, 238, 9, ink)}${bubble(104, 230, 7, ink)}${bubble(116, 248, 6, ink)}
        ${shine([108, 188], [124, 210], [136, 236])}`, 6)}
      ${lip(92, 146, 42, ink, '#e8fcff')}`,
  },
]

// Each bottle has its own names for its colours, because all parts end up on one sheet.
const potionParts: Part[] = POTIONS.map(({ name, ink, glow, defs: stops, art }, i) => ({
  name, parent: 'forearmL', hidden: i > 0, box: [-14, 50, 212, 236], pivot: [96, 262],
  svg: `<defs>${light(name, [0, 160, 0, 266], stops)}${radial(`${name}Glow`, [[0, glow, 0.95], [0.55, glow, 0.5], [1, glow, 0]])}</defs><ellipse cx="92" cy="170" rx="102" ry="112" fill="url(#${name}Glow)"/><g transform="translate(92 266) scale(1.1) translate(-92 -266)">${art(ink).replaceAll('#potion)', `#${name})`)}</g>`,
}))

// ---------------------------------------------------------------- body

const TORSO = outline('286,236! 262,268 244,310 236,370 238,430 234,480 236,506! 476,506! 476,480 474,430 478,370 468,316 446,272 414,236!')
/** Light fur on the chest, with tufts along both sides. */
const BELLY = outline('286,240! 284,300 296,316! 276,352 290,368! 272,412 288,428! 272,470 282,530! 330,530! 342,470 326,458! 346,408 332,396! 356,350 344,338! 372,300 384,240!')
const COAT_FAR = outline('290,232! 262,268 244,310 236,370 238,430 234,510! 272,510! 266,440 272,370 288,300 300,250!')
const COAT_NEAR = outline('404,232! 446,262 470,312 480,370 476,430 478,510! 350,510! 344,440 350,376 372,310 388,250!')

/** Starts at the shoulder and ends on the chest, so the outline can stop before the armhole. */
const SLEEVE_R = outline('458,278! 490,300 510,340 528,392 530,434 510,466 480,488! 452,440! 468,424 462,398 440,372 428,340 430,304')
const HEAD_SHADE = patch('M330 240 H490 V290 C450 322 390 330 330 318Z', CLOTH.shade, 0.45)
const LAPEL_NEAR = outline('392,246! 432,246! 432,268 424,292! 404,300! 416,314! 400,332 390,362! 376,330 372,300!')
const LAPEL_FAR = outline('296,232! 268,250 256,276! 246,304! 262,306! 256,322! 270,336 278,356! 290,310 300,262!')
const FLAP_L = outline('236,490! 226,540 204,586 190,622! 222,630 262,630! 276,570 284,490!')
const FLAP_R = outline('326,490! 318,550 324,600 336,640! 400,644 456,634 506,612! 492,560 482,520 478,490!')
const COAT_BACK = outline('262,480! 250,560 252,634! 330,646 420,642 474,622! 520,640 572,610! 544,560 512,520 484,480!')

const TAIL = outline('420,470! 470,500 510,552 552,590 584,590 604,562 618,520! 640,560 644,610 618,654 566,682 500,680 440,650 400,600!')

const TOES = [[300, 676], [326, 684], [355, 688]]
const leg = (fill: string, dx: number, dy: number) => `
  <g transform="translate(${dx} ${dy})">
    ${shaded(outline('374,494! 364,570 364,628 346,646 318,654 298,664 291,676 299,687 316,687! 326,694 344,691! 356,697 376,693! 404,695 438,691 452,670 452,632 468,570 470,494!'), `url(#${fill})`, INK.fur, `
      ${patch('M350 486 H480 V548 C440 552 410 550 392 546 C384 580 396 620 384 650 C356 664 320 668 284 676 L284 700 L462 700 L462 660 C436 676 412 672 400 652 C396 640 350 660 340 640Z', FUR.shade, 0.4)}
      ${nib([322, 660], [346, 654], [364, 644], 3.5, FUR.glint, 0.5)}
      ${nib([316, 688], [312, 678], [322, 668], 3.4, INK.fur, 0.9)}${nib([344, 692], [340, 680], [350, 670], 3.4, INK.fur, 0.9)}${nib([376, 694], [370, 682], [380, 672], 3.4, INK.fur, 0.9)}`, 6)}
    ${TOES.map(([x, y]) => `<path d="M${x - 1} ${y - 9} Q${x - 14} ${y - 6} ${x - 21} ${y + 9} Q${x - 8} ${y + 9} ${x + 3} ${y + 5}Z" fill="#f3e2c8" stroke="${INK.paw}" stroke-width="4" stroke-linejoin="round"/>`).join('')}
  </g>`

const finger = (x: number, y: number, a: number) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-4 -15 L1 -28 L6 -15Z" fill="#f3e2c8" stroke="${INK.paw}" stroke-width="3.5" stroke-linejoin="round"/>${shaded('M-10 12 V-8 Q-10 -19 0 -19 Q10 -19 10 -8 V12 Q0 20 -10 12Z', 'url(#pawR)', INK.paw, nib([2, -14], [8, -12], [6, 0], 2.4, '#c98a7c', 0.8), 4.5)}</g>`

const vial = (x: number, y: number, a: number, color: string, shade: string, ink: string) => `
  <g transform="translate(${x} ${y}) rotate(${a})">
    <path d="M-6 -8 h12 v12 h-12Z" fill="url(#cork)" stroke="${INK.brass}" stroke-width="4" stroke-linejoin="round"/>
    ${shaded('M-10 4 H10 V34 Q10 46 0 46 Q-10 46 -10 34Z', '#eafcff', ink, `<rect x="-14" y="14" width="28" height="40" fill="${color}"/><path d="M-14 14 H-2 V50 H-14Z" fill="${shade}" opacity=".5"/>${nib([5, 10], [7, 22], [5, 34], 2, '#fff', 0.9)}`, 4)}
  </g>`

/** The far arm. It hangs behind the coat, so the shoulder stays hidden in every pose. */
const armL: Part[] = [
  {
    name: 'armL', parent: 'body', box: [126, 276, 200, 130], pivot: [270, 326],
    svg: shaded(outline('280,288 246,292 204,306 164,322 146,344 152,370 176,384 212,380 254,372 290,360 304,324'), 'url(#coat)', INK.cloth, `
      ${patch('M130 350 C190 352 230 344 262 320 L240 280 L320 280 L310 400 L130 400Z', CLOTH.shade, 0.5)}${nib([186, 320], [210, 308], [236, 302], 4.5, CLOTH.glint, 0.6)}`, 6),
  },
  {
    name: 'forearmL', parent: 'armL', box: [48, 222, 172, 174], pivot: [174, 350],
    svg: `
      ${shaded(outline('152,360! 122,330 100,310 70,292 58,266 66,246 96,240 122,244 134,262 146,290 184,318!'), 'url(#limb)', INK.fur, `
        ${patch('M50 240 H140 V272 C126 292 100 296 60 290Z', '#5a2e34', 0.9)}${patch('M60 280 C100 300 130 330 150 370 L100 370Z', FUR.shade, 0.5)}`, 6)}
      ${shaded(outline('138,350! 150,332 168,316 186,306! 204,324 206,350 192,376 166,384! 150,372'), 'url(#coat)', INK.cloth, `${patch('M130 340 L160 330 L210 380 L160 400Z', CLOTH.shade, 0.4)}${trim('M138 352 C150 332 168 316 188 306', 6)}`, 6)}`,
  },
  ...potionParts,
  {
    name: 'fingersL', parent: 'forearmL', box: [42, 226, 110, 74], pivot: [96, 268],
    svg: finger(62, 262, -14) + finger(82, 266, -4) + finger(103, 266, 5) + finger(126, 258, 22),
  },
]

// ---------------------------------------------------------------- head

const SKULL = outline('212,134 226,104 258,76 306,60 358,62 406,84 438,120 452,158 480,188! 456,194 468,226! 440,226 438,256! 414,252 380,268 330,276 270,270 222,252 192,232 176,208 174,186 184,164 200,150')
const MUZZLE = outline('160,180! 200,170 238,176 262,182 288,192 316,206 366,204 412,208! 404,222 456,236! 420,300! 160,300!')

const STRAP = 'M200 118 Q240 92 300 84 Q376 78 420 106 Q446 126 470 160'
const strand = (from: [number, number], bend: [number, number], to: [number, number]) => nib(from, bend, to, 2.6, INK.fur, 0.9)

const EAR = 'M426 104 C428 90 446 88 457 97 C469 107 467 126 453 138'
const EYE_NEAR = 'M290 146 C304 132 330 126 350 134 C350 154 338 167 320 167 C302 167 292 158 290 146Z'
const EYE_FAR = 'M250 147 C240 134 226 130 214 136 C214 152 222 164 234 164 C244 163 250 157 250 147Z'
const FACE: [number, number, number, number] = [200, 114, 164, 66]

const eye = (d: string, x: number, y: number, rx: number, ry: number, lid: string) => `
  ${shaded(d, 'url(#eye)', INK.paw, `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2a1220"/><circle cx="${x + rx * 0.4}" cy="${y - ry * 0.4}" r="${n(rx * 0.42)}" fill="#fff"/>${patch(lid, '#9a4a12', 0.4)}`, 4.5)}`

export const otterArt: RigArt = {
  textureScale: 0.5,
  origin: [350, 695],
  defs,
  parts: [
    {
      name: 'tail', box: [390, 460, 266, 234], pivot: [440, 580],
      svg: shaded(TAIL, 'url(#tail)', INK.fur, `
        ${patch('M400 580 C470 640 560 660 650 580 L650 700 L390 700Z', FUR.shade, 0.45)}
        ${nib([612, 548], [628, 590], [600, 632], 5, FUR.glint, 0.75)}${nib([500, 560], [530, 592], [566, 602], 4, FUR.glint, 0.4)}
        ${nib([520, 640], [548, 644], [572, 634], 3.5, INK.fur, 0.4)}${nib([474, 630], [498, 644], [520, 644], 3.5, INK.fur, 0.4)}`, 6),
    },
    {
      name: 'coatBack', box: [240, 470, 344, 190], pivot: [360, 496],
      svg: shaded(COAT_BACK, 'url(#lining)', INK.cloth, `${nib([300, 520], [290, 580], [296, 640], 6, INK.cloth, 0.4)}${nib([500, 524], [526, 560], [546, 596], 5, '#5fb8c4', 0.6)}${trim('M470 624 C500 646 530 640 576 608')}`, 6),
    },
    { name: 'legL', box: [150, 474, 208, 222], pivot: [300, 530], svg: leg('far', -122, -12) },
    { name: 'legR', box: [272, 486, 208, 220], pivot: [420, 540], svg: leg('limb', 0, 0) },
    {
      name: 'body', box: [222, 222, 270, 296], pivot: [356, 500],
      svg: shaded(TORSO, 'url(#coat)', INK.cloth, '', 6),
    },
    ...armL,
    {
      name: 'chest', parent: 'body', box: [222, 222, 270, 296], pivot: [356, 500],
      svg: `
        ${shaded(TORSO, 'url(#limb)', INK.fur, `
          ${patch(BELLY, 'url(#cream)', 1)}
          ${patch('M240 230 H420 V292 C390 322 320 332 250 306Z', CREAM, 0.65)}
          ${patch('M240 260 L296 260 C278 340 284 420 290 520 L230 520Z', CREAM, 0.5)}`, 6)}
        ${shaded(COAT_FAR, 'url(#coat)', INK.cloth, `${patch('M220 230 H310 V520 H220Z', CLOTH.shade, 0.4)}${trim('M300 250 C292 290 272 340 268 400 C266 440 270 480 272 520', 5)}`, 6)}
        ${shaded(COAT_NEAR, 'url(#coat)', INK.cloth, `
          ${HEAD_SHADE}
                    ${trim('M388 250 C372 290 352 340 348 400 C344 440 348 480 350 520', 6)}`, 6)}
        ${shaded(LAPEL_FAR, 'url(#lapel)', INK.cloth, patch('M240 230 H310 V282 C290 290 270 292 250 288Z', CLOTH.shade, 0.5), 5)}${shaded(LAPEL_NEAR, 'url(#lapel)', INK.cloth, `${patch('M360 230 H480 V276 C440 296 410 300 360 300Z', CLOTH.shade, 0.5)}${nib([406, 316], [398, 330], [391, 348], 3, CLOTH.glint, 0.7)}`, 5)}
        ${button(380, 372)}${button(374, 410)}${button(374, 454)}`,
    },
    {
      name: 'coatL', parent: 'body', box: [178, 480, 114, 160], pivot: [258, 494],
      svg: shaded(FLAP_L, 'url(#coat)', INK.cloth, `${patch('M180 480 H262 C250 540 230 600 220 640 H180Z', CLOTH.shade, 0.5)}${trim('M282 484 C272 570 266 600 258 630 C230 632 210 628 186 620')}`, 6),
    },
    {
      name: 'coatR', parent: 'body', box: [308, 480, 210, 174], pivot: [410, 494],
      svg: shaded(FLAP_R, 'url(#coat)', INK.cloth, `
        ${patch('M330 480 H500 V520 C450 540 400 540 330 530Z', CLOTH.shade, 0.5)}
        ${patch('M400 530 C404 570 416 610 440 650 L380 650 C376 600 384 560 400 530Z', CLOTH.shade, 0.4)}
        ${nib([462, 530], [482, 570], [500, 598], 5, CLOTH.glint, 0.6)}
        ${trim('M344 484 C338 550 344 600 356 640 C420 642 480 628 526 604')}`, 6),
    },
    {
      name: 'belt', parent: 'body', box: [222, 470, 270, 60], pivot: [356, 496],
      svg: `${shaded('M230 484 Q356 502 484 482 L486 510 Q356 530 230 512Z', 'url(#leather)', INK.leather, `${patch('M220 500 Q356 518 490 498 V540 H220Z', '#3a1c1c', 0.4)}${nib([380, 494], [430, 494], [474, 488], 2.4, '#dba782', 0.8)}`, 5)}
        <rect x="288" y="480" width="44" height="40" rx="7" fill="url(#brass)" stroke="${INK.brass}" stroke-width="5"/><rect x="299" y="491" width="22" height="18" rx="3" fill="#603c30" stroke="${INK.brass}" stroke-width="4"/>`,
    },
    {
      name: 'vials', parent: 'belt', box: [354, 494, 120, 76], pivot: [412, 502],
      svg: vial(372, 512, 6, '#ff7a3a', '#c02040', '#7a1626') + vial(404, 512, -3, '#5fdc70', '#0d8a50', '#14552f') + vial(436, 510, -9, '#a874f2', '#5230b0', '#33206e'),
    },
    {
      name: 'armR', parent: 'body', box: [364, 264, 180, 270], pivot: [446, 320],
      svg: `
        ${shaded(outline('470,430! 446,440 424,450 408,466 410,488 434,500 480,488!'), 'url(#limb)', INK.fur, patch('M400 480 C430 484 460 476 500 452 V510 H400Z', FUR.shade, 0.5), 5)}
        ${shaded(outline('440,446 414,450 392,462 380,480 386,498 410,504 436,496 450,474'), 'url(#pawR)', INK.paw, '', 5)}
        ${finger(388, 494, 196)}${finger(405, 500, 184)}${finger(423, 499, 174)}${finger(439, 490, 160)}
        ${shaded(SLEEVE_R, 'url(#coat)', 'none', `${HEAD_SHADE}
          ${patch('M410 330 C450 350 484 390 486 424 L466 452 L484 492 L410 470Z', CLOTH.shade, 0.5)}
          ${nib([488, 312], [514, 370], [518, 426], 5, CLOTH.glint, 0.7)}${nib([478, 408], [492, 410], [506, 400], 3.5, CLOTH.shade, 0.7)}
          ${trim('M450 436 L480 492', 6)}`)}
        <path d="${SLEEVE_R}" pathLength="100" stroke-dasharray="84 100" fill="none" stroke="${INK.cloth}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>`,
    },
    {
      name: 'head', parent: 'body', box: [140, 40, 356, 250], pivot: [350, 250],
      svg: `
        ${shaded(oval(230, 94, 17, 16), 'url(#fur)', INK.fur, patch(oval(226, 98, 9, 9), FUR.shade, 0.7), 6)}
        ${shaded(SKULL, 'url(#fur)', INK.fur, `
          ${patch('M170 200 C220 226 290 236 350 226 C390 222 420 214 490 200 L490 300 L160 300Z', FUR.shade, 0.35)}
          ${patch(MUZZLE, 'url(#cream)', 1)}
          ${patch('M160 214 C220 250 300 258 360 244 C392 238 416 234 440 226 L440 300 L160 300Z', CREAM, 0.65)}
          ${patch('M286 134 C310 118 344 118 360 134 C364 158 342 176 316 176 C294 174 282 158 286 134Z M254 134 C240 120 218 122 208 136 C208 158 220 170 238 168 C252 162 260 150 254 134Z', FUR.shade, 0.6)}
          <path d="${STRAP}" fill="none" stroke="${INK.leather}" stroke-width="23"/><path d="${STRAP}" fill="none" stroke="#8a5a44" stroke-width="13"/><path d="${STRAP}" fill="none" stroke="#c08a64" stroke-width="3" transform="translate(1 -4)"/>
          ${nib([396, 80], [426, 92], [444, 118], 5, FUR.glint, 0.75)}
          ${nib([432, 176], [444, 184], [452, 198], 3.5, FUR.shade, 0.7)}${nib([414, 180], [426, 188], [434, 202], 3.5, FUR.shade, 0.7)}`, 6)}
        <path d="${EAR} C446 142 430 122 426 106Z" fill="url(#fur)"/>${patch('M434 110 C444 104 454 110 452 124 C446 130 438 122 434 110Z', FUR.shade, 0.8)}<path d="${EAR}" fill="none" stroke="${INK.fur}" stroke-width="6" stroke-linecap="round"/>${nib([440, 100], [454, 101], [460, 114], 3, FUR.glint, 0.8)}
        ${nib([226, 190], [262, 170], [304, 198], 3, CREAM, 0.9)}${nib([194, 196], [204, 208], [200, 220], 3.5, INK.fur, 0.9)}
        ${[[236, 202], [254, 194], [258, 207], [276, 198]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${INK.cream}"/>`).join('')}
        ${strand([188, 206], [170, 204], [152, 192])}${strand([190, 214], [172, 218], [154, 214])}
        ${shaded(outline('172,166 194,152 220,156 230,169 215,188 198,197 178,187 168,177'), 'url(#nose)', INK.paw, nib([188, 163], [204, 156], [218, 165], 3.5, '#ffe6da', 0.9), 5)}
        ${nib([280, 134], [316, 92], [368, 118], 7.5, INK.fur)}${nib([262, 146], [246, 122], [218, 119], 7, INK.fur)}`,
    },
    {
      name: 'loupe', parent: 'head', box: [270, 10, 140, 100], pivot: [330, 92],
      svg: `
        <circle cx="372" cy="56" r="18" fill="url(#glass)" stroke="${INK.brass}" stroke-width="14"/><circle cx="372" cy="56" r="18" fill="none" stroke="url(#brass)" stroke-width="7"/>
        <circle cx="322" cy="66" r="29" fill="url(#glass)" stroke="${INK.brass}" stroke-width="18"/><circle cx="322" cy="66" r="29" fill="none" stroke="url(#brass)" stroke-width="10"/>
        ${nib([326, 46], [342, 52], [342, 68], 5, '#fff', 0.95)}${nib([306, 70], [310, 80], [320, 84], 3, '#fff', 0.6)}`,
    },
    {
      name: 'eyes', parent: 'head', box: FACE, pivot: [280, 148],
      svg: `${eye(EYE_NEAR, 314, 150, 9, 13, 'M286 150 C304 138 330 132 354 140 L354 120 L286 120Z')}${eye(EYE_FAR, 228, 149, 7, 12, 'M254 150 C240 138 226 136 210 142 L210 120 L254 120Z')}
        ${nib([284, 149], [314, 120], [356, 130], 5, INK.paw)}${nib([253, 150], [236, 124], [208, 134], 4.5, INK.paw)}`,
    },
    {
      name: 'eyesHurt', parent: 'head', hidden: true, box: FACE, pivot: [280, 148],
      svg: `<g fill="none" stroke="${INK.paw}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"><path d="M344 134 L300 150 L342 164"/><path d="M214 136 L244 150 L218 162"/></g>`,
    },
    {
      name: 'mouth', parent: 'head', box: [178, 190, 142, 60], pivot: [250, 214],
      svg: `${shaded(outline('204,216! 234,222 268,217 298,202! 296,220 276,234 246,237 220,229!'), '#5e1a2c', INK.paw, `${patch(outline('236,244 254,229 280,226 292,244'), '#d9667a', 1)}<path d="M204 210 L310 190 L298 212 L286 222 L278 213 L268 226 L260 216 L240 219 L234 232 L226 220Z" fill="#fff8ea"/>`, 4.5)}
        ${nib([290, 199], [302, 198], [306, 208], 3, INK.paw)}${nib([204, 216], [192, 219], [185, 211], 3, INK.paw)}`,
    },
    {
      name: 'mouthHurt', parent: 'head', hidden: true, box: [178, 190, 156, 66], pivot: [250, 214],
      svg: `${shaded(outline('204,226! 224,213 258,209 290,222! 278,238 246,243 218,238'), '#5e1a2c', INK.paw, '<path d="M204 222 L226 208 L264 204 L300 222 L280 224 L272 218 L240 220 L230 230 L222 224Z" fill="#fff8ea"/>', 4.5)}`,
    },
    {
      name: 'whiskers', parent: 'head', box: [264, 180, 180, 100], pivot: [272, 204],
      svg: strand([274, 196], [350, 184], [426, 204]) + strand([272, 204], [344, 206], [408, 242]) + strand([268, 212], [326, 226], [366, 268]),
    },
  ],
}
