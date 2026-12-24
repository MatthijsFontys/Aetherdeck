import { INK as MAGE_INK, light, outline, pieces as his, sparkle, swirl } from './mage'
import { gradient, nib, patch, radial, shaded, softFilter, star, type RigArt } from './rig'

// The girl mage: a cheerful scholar with a straw hat, a red jacket, a check skirt and a satchel full of scrolls.
// Same part names, joints and feet as the mage, so every spell and animation fits both.
// Light comes from the upper right, where the crystal glows.
export const INK = { ...MAGE_INK, straw: '#7a5424', wine: '#4f1220', cape: '#360a19', wool: '#7a5a4c', brown: '#43210f', grip: '#3f173a', hair: '#5e211d', leather: '#4a271c', leg: '#33182a', crystal: '#8a2f6d' }
export const LASH = '#43201f'
/** The folds and the dark side of her jacket. */
export const RED_SHADE = '#6d1426'

export const defs = [
  softFilter(7),
  light('hat', [310, 170, 520, 40], [[0, '#e2b45c'], [0.5, '#f7d98a'], [1, '#fff0b8']]),
  light('brim', [260, 230, 680, 120], [[0, '#e2b45c'], [0.5, '#f8dc90'], [1, '#fff3c4']]),
  light('under', [280, 270, 660, 150], [[0, '#c98f48'], [0.5, '#b97d3a'], [1, '#edc478']]),
  light('capeIn', [120, 0, 660, 0], [[0, '#d9c3b0'], [0.5, '#e9d8c2'], [1, '#f5e8d2']]),
  light('capeOut', [40, 780, 340, 400], [[0, '#7d2038'], [0.5, '#651830'], [1, '#4a1024']]),
  light('capeFlap', [640, 500, 750, 800], [[0, '#651830'], [1, '#842540']]),
  light('jacket', [300, 0, 640, 0], [[0, '#a3243a'], [0.55, '#cc3f48'], [1, '#e05e58']]),
  light('wool', [360, 0, 620, 0], [[0, '#e8d8c2'], [0.5, '#fff8e8'], [1, '#fffaf0']]),
  light('camel', [310, 0, 640, 0], [[0, '#cf9a55'], [0.55, '#ecc07c'], [1, '#f6d596']]),
  light('satchel', [540, 560, 650, 670], [[0, '#c98a4c'], [1, '#99602f']]),
  gradient('gold', [[0, '#ffe59c'], [1, '#dd9c40']]),
  light('moon', [740, 260, 900, 120], [[0, '#d08a38'], [0.5, '#f4c564'], [1, '#fff0b4']]),
  light('skin', [430, 0, 550, 0], [[0, '#f8c9a4'], [0.5, '#ffdcbc'], [1, '#ffe7cf']]),
  light('hair', [390, 320, 580, 140], [[0, '#b8472a'], [0.5, '#dc6a35'], [1, '#f39350']]),
  light('hairBack', [180, 690, 450, 260], [[0, '#d8683a'], [0.5, '#bd4c2c'], [1, '#8e3324']]),
  light('lock', [360, 520, 440, 290], [[0, '#e47a40'], [0.6, '#cc582f'], [1, '#b8472a']]),
  light('legs', [370, 0, 460, 0], [[0, '#4a2b40'], [0.6, '#734860'], [1, '#5f394f']]),
  light('legsR', [490, 0, 586, 0], [[0, '#4a2b40'], [0.6, '#794d66'], [1, '#683f57']]),
  gradient('leather', [[0, '#c98652'], [1, '#9c5a38']]),
  gradient('boot', [[0, '#99583a'], [0.55, '#c27c4c'], [1, '#a9653f']], 'h'),
  gradient('shaft', [[0, '#5a3340'], [0.55, '#8d5a5a'], [1, '#6d4048']], 'h'),
  radial('iris', [[0, '#c8f7b4'], [0.5, '#3fae7f'], [1, '#17614f']], 'cx="0.5" cy="0.9" r="0.9"'),
  radial('halo', [[0, '#fff0c9', 0.95], [0.45, '#ffc3d9', 0.42], [1, '#ffb0d0', 0]]),
].join('')

const WARM: [string, string, string] = ['#ff9fc8', '#ffd9a0', '#fffdf2']

const BANGS = outline('398,205! 390,240 396,268 402,292 396,318 384,340! 410,330 426,308 432,284 430,262 434,236 446,214 460,200 482,190! 485,205 493,218 506,229! 504,213 508,198 519,180! 527,196 540,208 556,217! 558,240 558,264 553,284 556,304 566,320! 582,302 586,274 580,246 582,216 574,180! 560,150 540,130! 440,150!')

const TAIL = outline('396,27! 362,22 332,34 314,50 292,50 270,62 256,86 250,120! 264,104 280,97 296,102 318,92 340,85 362,90 384,110!')

type Point = [number, number]
export const moved = (transform: string, svg: string) => `<g transform="${transform}">${svg}</g>`
export const line = (d: string, color: string, width: number) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`

/** Lies open to the right, around 0,0. The bite is a smaller circle, moved by `shift`. */
const crescent = (r: number, bite: number, shift: number) => {
  const x = (r * r - bite * bite + shift * shift) / (2 * shift)
  const y = Math.sqrt(r * r - x * x)
  return `M${x} ${-y} A${r} ${r} 0 1 0 ${x} ${y} A${bite} ${bite} 0 1 1 ${x} ${-y}Z`
}

/** The staff stands upright here, with its tip at 0,0. */
const HOLD = 'translate(577 945) rotate(18.07)'

// ---------------------------------------------------------------- clothes

/** Cape cloth with a thin golden edge. */
export function cloth(points: string, fill: string, folds: string) {
  const shape = outline(points)
  return shaded(shape, fill, INK.cape, folds + line(shape, '#8a5312', 23) + line(shape, '#f3bd5c', 16))
}

/** The points where the pleats of her skirt meet the hem, which hangs a little lower in the middle. */
export const hemline = ([x1, y1]: Point, [x2, y2]: Point) =>
  Array.from({ length: 11 }, (_, i): Point => [x1 + ((x2 - x1) * i) / 10, y1 + ((y2 - y1) * i) / 10 + 22 * Math.sin((Math.PI * i) / 10)])

/** Her pleated check skirt, from the two ends of the waist to the points along the hem. */
export function skirt(left: Point, right: Point, hem: Point[]) {
  const last = hem.length - 1
  /** A point on pleat `i`: at the waist for 0, at the hem for 1. */
  const on = (i: number, part: number) => {
    const top = [left[0] + ((right[0] - left[0]) * i) / last, left[1] + ((right[1] - left[1]) * i) / last + 10 * Math.sin((Math.PI * i) / last)]
    return [top[0] + (hem[i][0] - top[0]) * part, top[1] + (hem[i][1] - top[1]) * part]
  }
  const side = ([x1, y1]: Point, [x2, y2]: Point) => [`${x1 + (x2 - x1) * 0.325} ${y1 + (y2 - y1) * 0.35}`, `${x1 + (x2 - x1) * 0.35} ${y1 + (y2 - y1) * 0.72}`]
  const [down, up] = [side(left, hem[0]), side(right, hem[last]).reverse()]
  const teeth = hem.slice(1).map(([x, y], i) => `L${hem[i][0] + (x - hem[i][0]) * 0.82} ${hem[i][1] + (y - hem[i][1]) * 0.82 + 7} L${x} ${y}`).join(' ')
  const stripe = (part: number, color: string, width: number) => line(`M${hem.map((_, i) => on(i, part)).join(' L')}`, color, width)
  const shape = `M${left} C${down.join(' ')} ${hem[0]} ${teeth} C${up.join(' ')} ${right} Q${(left[0] + right[0]) / 2} ${(left[1] + right[1]) / 2 + 12} ${left}Z`
  return shaded(shape, 'url(#camel)', INK.brown, `
    <g opacity=".85">${[0.36, 0.63, 0.9].map((part) => stripe(part, '#b3303f', 9) + stripe(part + 0.08, '#fff3d6', 3.5)).join('')}</g>
    ${hem.slice(1, -1).map(([x, y], i) => patch(`M${on(i + 1, 0)} L${x} ${y} L${x - 13} ${y + 9} L${on(i + 1, 0)[0] - 4} ${on(i + 1, 0)[1]}Z`, '#6b3d1c', 0.42)).join('')}
    ${patch(`M${left} L${right} L${on(last, 0.24)} Q${on(last >> 1, 0.28)} ${on(0, 0.24)}Z`, '#6b3d1c', 0.4)}`)
}

/** The tails and the loops of the bow at her collar. */
const BOW = ['484,390! 473,409 463,428! 473,428 477,436! 489,414 492,393!', '485,393! 492,414 498,439! 505,430 514,430! 506,407 493,388!', '487,388! 473,374 455,369 447,378 452,394 466,400!', '487,388! 501,374 519,369 527,378 522,394 508,400!']
const STRAP = 'M384 372 Q500 470 590 590'
const SCROLLS = [[572, 540, -16], [594, 532, 4], [616, 542, 20]]

/** What also comes back in the kneeling pose. */
export const pieces = {
  boot: `
    ${shaded(outline('510,824! 512,866 522,910 536,946 541,980 540,1017! 559,1020 563,1008! 582,1014 602,1026 628,1031 650,1025 649,1010 632,997 610,981 593,960 584,930 576,888 568,826!'), 'url(#boot)', INK.leather,
      `${patch('M504 820 L528 820 C530 880 548 930 556 970 L552 1024 L534 1024Z', '#5c2f20', 0.45)}${patch('M538 1002 C576 1006 606 1022 656 1012 L656 1040 L534 1040Z', '#5c2f20', 0.6)}${nib([558, 870], [566, 910], [578, 940], 4, '#f0b888', 0.6)}${nib([604, 986], [626, 998], [642, 1008], 3, '#f0b888', 0.75)}`)}
    ${shaded(outline('533,954! 560,952 588,938! 595,952 594,962! 568,976 540,978!'), '#7d4430', INK.leather, '', 4)}`,
  bootCuff: `
    ${shaded(outline('502,802! 501,828 506,850! 540,859 574,845! 575,822 571,798! 536,810!'), 'url(#leather)', INK.leather, `${patch('M496 796 L518 802 L522 860 L498 854Z', '#5c2f20', 0.4)}${nib([510, 844], [540, 853], [570, 840], 3, '#f4c79a', 0.8)}`)}`,
  /** Blouse, belt and cropped jacket. */
  bodice: `
    ${shaded(outline('440,350! 420,420 424,490 430,548! 480,560 532,548! 540,490 548,420 530,350!'), 'url(#wool)', INK.wool, `${patch('M420 380 H560 V446 Q490 470 420 446Z', '#a98699', 0.4)}${line('M486 440 V552', '#c9b29c', 3)}${[466, 494, 522].map((y) => `<circle cx="486" cy="${y}" r="4" fill="#d8a24c" stroke="${INK.wool}" stroke-width="2"/>`).join('')}`)}
    ${shaded(outline('414,526! 478,540 540,526! 543,549! 480,564 412,551!'), 'url(#satchel)', INK.brown, patch('M410 544 Q478 560 545 542 V580 H410Z', '#5a2f16', 0.45), 4)}
    ${shaded(outline('440,340! 392,356 354,378! 366,420 384,460 392,506! 420,516 446,506! 458,470 462,420 470,386!'), 'url(#jacket)', INK.wine, `${patch('M350 370 L400 366 C394 420 410 470 416 520 L386 510Z', RED_SHADE, 0.45)}${line('M392 506 C420 516 430 512 446 506 C458 470 462 420 470 386', '#ffd98f', 8)}`)}
    ${shaded(outline('500,386! 508,420 512,470 524,506! 548,514 566,502! 568,460 580,420 592,384! 566,360 530,340!'), 'url(#jacket)', INK.wine, `${line('M500 386 C508 420 512 470 524 506 C540 514 552 512 566 502', '#ffd98f', 8)}${nib([560, 440], [552, 470], [552, 494], 4, '#ff9d8c', 0.6)}`)}
    ${[432, 464].map((y) => `<circle cx="${450 - (y - 432) * 0.15}" cy="${y}" r="6" fill="#ffd98f" stroke="${INK.gold}" stroke-width="3"/>`).join('')}`,
  strap: line(STRAP, INK.brown, 17) + line(STRAP, '#b67a40', 9),
  satchel: `
    ${SCROLLS.map(([x, y, turn], i) => moved(`translate(${x} ${y}) rotate(${turn})`, `${shaded('M-10 0 H10 V56 H-10Z', i === 1 ? '#ffe9bd' : '#fff8e6', INK.wool, patch('M-12 0 H-4 V60 H-12Z', '#c79c62', 0.4), 4)}<ellipse rx="10" ry="4.5" fill="#f3d9a4" stroke="${INK.wool}" stroke-width="3.5"/>${line('M-10 22 H10', '#c63a45', 6)}`)).join('')}
    ${shaded(outline('544,574! 594,582 644,570! 650,620 644,660! 596,672 552,664! 542,620!'), 'url(#satchel)', INK.brown, patch('M538 640 H656 V680 H538Z', '#5a2f16', 0.4))}
    ${shaded(outline('540,570! 594,580 648,566! 650,600 636,620! 596,632 556,624! 542,604!'), '#b67a40', INK.brown, nib([552, 582], [596, 592], [638, 578], 3, '#f6d29a', 0.8))}
    <path transform="translate(594 624) rotate(-25)" d="${crescent(17, 13, 8.5)}" fill="#ffdc84" stroke="${INK.gold}" stroke-width="4" stroke-linejoin="round"/>`,
  /** Her hand around the staff. */
  fist: `
    ${shaded(outline('690,484! 700,472 714,467 726,474 729,492 728,500! 743,504 748,512 742,518 739,526 730,536 718,537 706,530 688,534! 684,508!'), 'url(#skin)', INK.skin, patch('M684 515 L745 512 L745 545 L684 545Z', '#d98f6c', 0.45), 4)}
    ${nib([712, 502], [728, 500], [744, 505], 2.2, INK.skin)}${nib([710, 514], [726, 513], [742, 518], 2.2, INK.skin)}${nib([708, 525], [722, 525], [736, 529], 2.2, INK.skin)}`,
  staff: `
    ${shaded('M-8 -4 L-9 -700 L9 -700 L8 -4 Q0 6 -8 -4Z', 'url(#shaft)', INK.wood, `${patch('M-10 0 V-700 H-4 V0Z', '#3a1f2c', 0.45)}${nib([4, -60], [5, -200], [4, -400], 1.6, '#d79f95', 0.7)}${nib([4, -500], [5, -580], [4, -660], 1.6, '#d79f95', 0.7)}`)}
    ${shaded('M-10 -46 L-10 0 L0 22 L10 0 L10 -46Z', 'url(#gold)', INK.gold, patch('M-12 -50 H-3 V24 H-12Z', '#9a6430', 0.45))}
    ${shaded('M-12 -560 H12 V-420 H-12Z', '#7d3566', INK.grip, `${patch('M-14 -562 H-4 V-418 H-14Z', '#3f173a', 0.5)}<path d="M-14 -540 L14 -528 M-14 -516 L14 -504 M-14 -492 L14 -480 M-14 -468 L14 -456 M-14 -444 L14 -432" stroke="${INK.grip}" stroke-width="3" opacity=".7"/>`)}
    ${[-566, -416].map((y) => shaded(`M-14 ${y - 7} H14 V${y + 7} H-14Z`, 'url(#gold)', INK.gold, '', 4)).join('')}
    ${shaded(outline('-10,-700! -18,-716 -14,-734! 14,-734! 18,-716 10,-700!'), 'url(#gold)', INK.gold, patch('M-20 -740 H-6 V-690 H-20Z', '#9a6430', 0.45))}`,
  moon: shaded('M-62 -862 A88 88 0 1 0 62 -862 A72 72 0 1 1 -62 -862Z', 'url(#moon)', INK.gold,
    `${patch('M-62 -862 A88 88 0 0 0 40 -722 A96 96 0 0 1 -62 -862Z', '#a9692c', 0.45)}${nib([80, -826], [74, -764], [20, -728], 5, '#fffbe0', 0.85)}`),
}

/** The crystal between the horns of the moon. Facets go from top to bottom. */
export const crystal = ([base, top, topL, midL, mid, midR, lowL, low, lowR, glint]: string[], ink: string) =>
  shaded('M0 -884 L30 -834 L26 -796 L0 -756 L-26 -796 L-30 -834Z', base, ink,
    `<path d="M0 -884 L30 -834 L12 -828 L-10 -828Z" fill="${top}"/><path d="M0 -884 L-10 -828 L-30 -834Z" fill="${topL}"/>
     <path d="M-10 -828 L-30 -834 L-26 -796 L-8 -798Z" fill="${midL}"/><path d="M-10 -828 L12 -828 L10 -798 L-8 -798Z" fill="${mid}"/><path d="M12 -828 L30 -834 L26 -796 L10 -798Z" fill="${midR}"/>
     <path d="M-8 -798 L-26 -796 L0 -756Z" fill="${lowL}"/><path d="M-8 -798 L10 -798 L0 -756Z" fill="${low}"/><path d="M10 -798 L26 -796 L0 -756Z" fill="${lowR}"/>
     <path d="M-6 -824 L6 -824 L-2 -804 L-6 -804Z" fill="${glint}"/>`, 4.5)
export const ROSE = ['#ff9ccb', '#ffe3ec', '#ffc6dd', '#f279b4', '#fff4f4', '#ff8cc0', '#cf4f97', '#ffb7d6', '#e563a6', '#ffffff']

const openEye = (white: string, x: number, rx: number, lash: string) => `
  ${shaded(outline(white), '#fffdf8', 'none',
    `<ellipse cx="${x}" cy="238.5" rx="${rx}" ry="16" fill="url(#iris)" stroke="#124a42" stroke-width="2"/><ellipse cx="${x + 0.5}" cy="239" rx="${rx * 0.45}" ry="7" fill="#0f2c2e"/>
     ${patch('M440 210 H560 V231 Q500 226 440 233Z', '#3d5a55', 0.38)}<ellipse cx="${x + 4.5}" cy="230" rx="4.4" ry="5" fill="#fff"/><circle cx="${x - 4.5}" cy="247" r="2.4" fill="#eaffe6"/>`)}
  <path d="${outline(lash)}" fill="${LASH}" stroke="${LASH}" stroke-width="1.5" stroke-linejoin="round"/>`

export const mageGirlArt: RigArt = {
  textureScale: 0.55,
  origin: [445, 1040],
  defs,
  parts: [
    {
      // The lining, and the edge that blows forward on the other side.
      name: 'capeFar',
      box: [80, 370, 700, 470],
      pivot: [440, 400],
      svg: `
        ${cloth('330,396! 262,490 196,570 134,650 96,716! 170,766 270,794 360,806 450,806 540,798 610,784 664,764! 646,680 624,580 592,396!', 'url(#capeIn)',
          `${patch('M330 396 H592 L640 700 Q480 760 250 700Z', '#7a5148', 0.42)}${patch('M330 396 L96 716 L230 780 C290 700 340 600 390 480Z', '#7a5148', 0.35)}${nib([262, 600], [230, 690], [214, 776], 6, '#8d6455', 0.5)}${nib([470, 660], [464, 740], [468, 802], 6, '#8d6455', 0.4)}${nib([610, 600], [624, 690], [628, 776], 5, '#8d6455', 0.4)}`)}
        ${cloth('592,396! 620,510 644,600 676,680 716,742 754,782! 728,806 696,818 664,818! 660,760 646,690 628,600 604,510!', 'url(#capeFlap)', patch('M600 480 L640 640 L668 820 L690 814 C690 760 670 700 650 640Z', '#2d0613', 0.4))}`,
    },
    {
      name: 'cape',
      box: [0, 370, 370, 440],
      pivot: [440, 400],
      svg: cloth('330,396! 276,478 206,546 128,594 58,630 22,680 28,748! 62,738 94,750 122,790! 140,716 178,646 232,576 290,490 344,420!', 'url(#capeOut)',
        `${patch('M344 410 C290 520 200 600 140 680 L122 790 L160 690 L300 490Z', '#2d0613', 0.45)}${nib([262, 512], [170, 596], [78, 662], 7, '#c25a70', 0.55)}${nib([226, 566], [150, 640], [98, 716], 5, '#2d0613', 0.5)}`),
    },
    {
      // Long waves behind her back. The rest of her hair moves with her head.
      name: 'hair',
      box: [105, 185, 505, 575],
      pivot: [440, 290],
      svg: `
        ${shaded(outline('470,200! 480,340 510,366 546,362 574,342! 592,306 592,256 580,200!'), '#8a3324', INK.hair, patch('M470 200 H566 V370 H470Z', '#6d2420', 0.6))}
        ${shaded(outline('440,230! 396,250 370,288 356,336 328,374 286,412 256,456 246,504 228,546 192,574 160,572 138,548! 140,584 176,610 236,594! 230,630 200,672 154,686 116,664! 130,706 200,720 274,664! 282,694 268,722 236,736! 288,744 334,686 338,618 332,574 352,524 392,470 430,400 460,330!'), 'url(#hairBack)', INK.hair,
          `${patch('M460 230 L460 420 L390 480 L340 560 L336 640 L290 730 C306 650 302 580 326 520 C350 460 394 400 440 230Z', '#6d2420', 0.5)}
           ${nib([360, 340], [316, 410], [272, 456], 7, '#f7ab6a', 0.65)}${nib([264, 490], [250, 566], [180, 588], 6, '#f7ab6a', 0.6)}${nib([292, 520], [276, 640], [176, 696], 6, '#f39a58', 0.55)}${nib([310, 620], [306, 690], [270, 728], 5, '#f39a58', 0.45)}
           ${nib([344, 400], [286, 470], [270, 540], 4.5, INK.hair, 0.55)}${nib([318, 480], [286, 560], [280, 650], 4.5, INK.hair, 0.5)}${nib([270, 540], [264, 570], [238, 592], 3.5, INK.hair, 0.5)}`)}`,
    },
    {
      name: 'legR',
      box: [485, 640, 185, 400],
      pivot: [530, 650],
      svg: `
        ${shaded(outline('494,662! 498,700 504,750 508,800 514,850! 562,848! 568,800 576,730 578,662!'), 'url(#legsR)', INK.leg,
          `${patch('M480 650 h110 v66 q-50 36 -100 6Z', '#2c1424', 0.5)}${patch('M486 640 C506 710 516 780 526 850 L506 850 L490 720Z', '#2c1424', 0.45)}${nib([562, 716], [560, 760], [554, 800], 4, '#b98a9f', 0.65)}`)}
        ${pieces.boot}
        ${pieces.bootCuff}`,
    },
    {
      // Carries her weight.
      name: 'legL',
      box: [335, 640, 145, 425],
      pivot: [400, 650],
      svg: `
        ${shaded(outline('378,662! 382,700 384,750 382,800 384,850! 430,850! 438,800 450,740 464,662!'), 'url(#legs)', INK.leg,
          `${patch('M366 650 h112 v66 q-50 36 -110 6Z', '#2c1424', 0.5)}${patch('M366 640 C394 720 392 780 400 850 L376 850 L376 720Z', '#2c1424', 0.4)}${nib([442, 720], [434, 760], [426, 800], 4, '#b98a9f', 0.6)}`)}
        ${shaded(outline('377,824! 374,864 376,910 380,945 377,975 366,1000 352,1022 349,1038 362,1050 386,1052 406,1046 415,1028 413,1000 413,972 422,920 433,868 434,826!'), 'url(#boot)', INK.leather,
          `${patch('M372 820 L396 820 C392 890 396 950 384 990 C372 1016 370 1036 374 1060 L344 1060 L366 960Z', '#5c2f20', 0.42)}${patch('M342 1026 C366 1046 392 1044 420 1026 L420 1060 L342 1060Z', '#5c2f20', 0.6)}${nib([420, 872], [410, 914], [406, 946], 4, '#f0b888', 0.6)}${nib([386, 1000], [398, 1004], [402, 1020], 3.5, '#f0b888', 0.6)}`)}
        ${shaded(outline('370,948! 394,957 420,950! 420,965 416,975! 392,981 367,972!'), '#7d4430', INK.leather, '', 4)}<g fill="none"><rect x="384" y="953" width="19" height="23" rx="4" stroke="${INK.gold}" stroke-width="8"/><rect x="384" y="953" width="19" height="23" rx="4" stroke="#f0bb62" stroke-width="4"/></g>
        ${shaded(outline('371,802! 368,826 371,849! 404,860 440,850! 443,826 440,802! 406,813!'), 'url(#leather)', INK.leather, `${patch('M364 796 L388 804 L392 862 L366 856Z', '#5c2f20', 0.4)}${nib([375, 843], [406, 854], [436, 844], 3, '#f4c79a', 0.8)}`)}`,
    },
    {
      name: 'body',
      box: [300, 330, 350, 420],
      pivot: [470, 540],
      svg: skirt([416, 536], [542, 536], hemline([318, 708], [628, 694])) + pieces.bodice + pieces.strap,
    },
    {
      // Hangs from the strap, so it can swing.
      name: 'satchel',
      box: [525, 510, 140, 175],
      pivot: [580, 560],
      svg: pieces.satchel,
    },
    {
      // Her hand rests on her hip.
      name: 'armBack',
      box: [240, 345, 200, 250],
      pivot: [345, 412],
      svg: `
        ${shaded(outline('372,532! 394,525 412,530 424,540! 431,547 428,555! 431,562 424,569! 420,577 406,579 388,574 370,562!'), 'url(#skin)', INK.skin, `${patch('M368 560 H430 V580 H368Z', '#e0946f', 0.45)}${nib([400, 543], [414, 548], [428, 555], 2, INK.skin)}${nib([398, 557], [412, 563], [424, 569], 2, INK.skin)}`, 4)}
        ${shaded(outline('286,508! 330,518 384,525! 386,546 380,570! 330,564 272,550!'), 'url(#jacket)', INK.wine, patch('M270 536 C320 550 350 552 390 552 L390 580 L270 570Z', RED_SHADE, 0.5))}
        ${shaded(outline('350,372! 312,402 280,446 258,492 256,524 270,546 292,556! 306,548 316,530 314,512! 336,490 366,456 392,400!'), 'url(#jacket)', INK.wine,
          `${patch('M310 400 C276 450 266 500 290 556 L250 550 L250 480Z', RED_SHADE, 0.5)}${nib([330, 456], [316, 480], [304, 496], 4, INK.wine, 0.5)}${nib([284, 500], [300, 506], [308, 524], 4, INK.wine, 0.5)}`)}
        ${shaded(outline('348,512! 370,518 390,518! 394,548 388,580! 364,580 342,572! 350,544!'), 'url(#wool)', INK.wool, patch('M340 552 H396 V584 H340Z', '#a98699', 0.4), 4)}`,
    },
    {
      // Neck, and the far half of her wide collar.
      name: 'collar',
      box: [280, 255, 300, 225],
      pivot: [470, 380],
      svg: `
        ${shaded('M430 326 L538 326 L524 394 L468 402Z', '#fff8e8', INK.wool)}
        ${shaded(outline('446,264! 450,310 456,340 484,376! 508,348 508,300 510,270!'), 'url(#skin)', INK.skin, patch('M440 270 H520 V312 L494 338 C474 330 460 318 440 306Z', '#cf8263', 0.7))}
        ${shaded(outline('444,322! 400,336 356,362 324,396! 352,430 400,446 446,448! 470,414 486,384! 462,364!'), 'url(#wool)', INK.wool, `${patch('M320 390 L450 452 L446 420 C410 400 390 370 396 330Z', '#a98699', 0.35)}${line('M338 398 C366 422 400 432 440 434 C456 412 466 398 474 386', '#c63a45', 6)}`)}`,
    },
    {
      // The underside of the brim, the hair behind her neck and the face.
      name: 'head',
      box: [245, 100, 455, 300],
      pivot: [470, 318],
      svg: `
        ${shaded(outline('258,226! 330,206 430,166 540,138 620,136 686,164! 672,200 634,232 584,252 500,264 412,266 330,258 285,246!'), 'url(#under)', INK.straw,
          `${patch('M390 280 L410 200 L570 150 L690 150 C650 170 610 200 580 230 L520 270Z', '#7a4a1c', 0.6)}${nib([676, 176], [640, 218], [588, 242], 6, '#fff0c0', 0.45)}`)}
        ${shaded(outline('412,200! 384,232 374,276 380,320 394,352! 418,332 436,306 446,240!'), '#a33d28', INK.hair, patch('M420 240 H450 V360 H404Z', '#6d2420', 0.6))}
        ${shaded(outline('424,170! 424,232 428,256 440,278 464,298 484,309 494,311 504,308 526,290 542,266 549,242 556,170!'), 'url(#skin)', INK.skin,
          `<path d="${BANGS}" transform="translate(-3 8)" fill="#e39a76" opacity=".6"/>
           ${patch('M424 256 C444 284 474 302 494 304 C510 298 528 284 544 258 L550 292 L494 322 L428 292Z', '#eaa884', 0.5)}<ellipse cx="454" cy="264" rx="15" ry="6.5" fill="#ff7f70" opacity=".22"/><ellipse cx="454" cy="264" rx="9" ry="3.8" fill="#ff7f70" opacity=".18"/><ellipse cx="535" cy="262" rx="11" ry="6" fill="#ff7f70" opacity=".22"/><ellipse cx="535" cy="262" rx="6.5" ry="3.5" fill="#ff7f70" opacity=".18"/>`, 4)}
        <g fill="#c97a56" opacity=".75"><circle cx="488" cy="262" r="1.5"/><circle cx="479" cy="265" r="1.4"/><circle cx="470" cy="262" r="1.3"/><circle cx="522" cy="264" r="1.4"/><circle cx="531" cy="262" r="1.3"/></g>
        ${nib([509, 258], [512, 263], [507, 265], 1.8, '#c07a60', 0.9)}`,
    },
    {
      name: 'mouth',
      parent: 'head',
      box: [465, 262, 60, 38],
      pivot: [494, 282],
      svg: `${nib([479, 278], [496, 291], [512, 275], 2.3, '#9a4038')}${nib([511, 271], [514, 274], [512, 278], 1.4, '#c07a60', 0.9)}${nib([488, 293], [496, 295], [503, 292], 1.5, '#d98f70', 0.7)}`,
    },
    {
      name: 'mouthSmile',
      parent: 'head',
      hidden: true,
      box: [465, 262, 60, 42],
      pivot: [494, 282],
      svg: `${shaded(outline('475,274! 495,280 515,272! 515,282 508,292 498,297 487,293 479,284!'), '#8c2f38', '#7a2c30', `${patch('M470 268 H520 V276 Q496 286 472 279Z', '#fffaf2', 1)}${patch('M480 298 Q498 282 514 298Z', '#f08a86', 1)}`, 2.4)}`,
    },
    {
      name: 'mouthHurt',
      parent: 'head',
      hidden: true,
      box: [465, 262, 60, 38],
      pivot: [494, 282],
      svg: shaded(outline('484,287! 490,279 500,278 507,284! 503,291 492,292!'), '#8c2f38', '#7a2c30', patch('M480 292 Q496 284 510 294Z', '#f08a86', 1), 2.2),
    },
    {
      name: 'eyes',
      parent: 'head',
      box: [434, 206, 124, 58],
      pivot: [495, 240],
      svg: `
        ${openEye('449,241! 455,229 467,222 481,224 490,238! 487,247 479,254 467,254 457,250!', 472, 12.5, '441,232! 449,231! 456,222 469,216 483,219 493,237! 483,226 469,222 456,228 450,241!')}
        ${openEye('512,239! 518,227 529,222 541,226 547,238! 545,247 538,254 527,254 517,250!', 531, 10.5, '509,240! 516,224 529,216 542,220 548,225! 555,225! 549,240! 542,229 530,222.5 518,229!')}
        ${nib([458, 254], [468, 258.5], [480, 254.5], 1.3, INK.skin, 0.7)}${nib([519, 254], [528, 257.5], [538, 254.5], 1.3, INK.skin, 0.7)}`,
    },
    {
      name: 'eyesWink',
      parent: 'head',
      hidden: true,
      box: [434, 206, 124, 58],
      pivot: [495, 240],
      svg: `
        ${openEye('449,241! 455,229 467,222 481,224 490,238! 487,247 479,254 467,254 457,250!', 472, 12.5, '441,232! 449,231! 456,222 469,216 483,219 493,237! 483,226 469,222 456,228 450,241!')}
        <path d="${outline('509,246! 518,235 530,231 543,236 554,246! 543,241 530,238 519,241!')}" fill="${LASH}" stroke="${LASH}" stroke-width="2.4" stroke-linejoin="round"/>${nib([547, 238], [553, 238], [558, 234], 1.8, LASH)}
        ${nib([458, 254], [468, 258.5], [480, 254.5], 1.3, INK.skin, 0.7)}`,
    },
    {
      name: 'eyesHurt',
      parent: 'head',
      hidden: true,
      box: [434, 206, 124, 58],
      pivot: [495, 240],
      svg: `
        <path d="M446 226 C460 234 474 240 491 243 C476 248 462 251 448 256 C458 248 466 245 474 243 C464 240 454 234 446 226Z M552 226 C540 234 526 240 512 243 C524 248 536 251 550 256 C542 248 534 245 528 243 C536 240 546 234 552 226Z" fill="${LASH}" stroke="${LASH}" stroke-width="2" stroke-linejoin="round"/>
        ${nib([486, 226], [492, 230], [494, 235], 1.5, INK.skin, 0.7)}`,
    },
    {
      name: 'brows',
      parent: 'head',
      box: [440, 190, 120, 35],
      pivot: [495, 208],
      svg: `<path d="M446 211 C454 201 468 198 482 203 L481 206 C469 202.5 457 204.5 446 211Z M518 203 C528 196.5 540 198 551 206 C540 201.5 529 201.5 519 206Z" fill="#8a3424" stroke="#8a3424" stroke-width="2" stroke-linejoin="round"/>`,
    },
    {
      // Falls over her shoulder.
      name: 'lock',
      parent: 'head',
      box: [335, 225, 120, 310],
      pivot: [420, 285],
      svg: shaded(outline('404,240! 386,286 388,330 382,368 368,400 362,438 374,472 368,500 348,524! 380,524 402,504 410,474! 418,494 412,514! 432,488 434,448 420,414 422,380 436,344 440,300 434,240!'), 'url(#lock)', INK.hair,
        `${patch('M445 268 L432 330 L412 390 L424 450 L410 510 L440 500 L445 440 L430 410Z', '#8c3424', 0.45)}${nib([404, 296], [404, 350], [382, 410], 5, '#ffb87a', 0.65)}${nib([376, 424], [382, 460], [388, 496], 4.5, '#ffb87a', 0.6)}${nib([414, 330], [406, 384], [384, 430], 4, INK.hair, 0.55)}${nib([394, 440], [400, 470], [392, 500], 3.5, INK.hair, 0.5)}`, 4),
    },
    {
      name: 'bangs',
      parent: 'head',
      box: [375, 120, 220, 230],
      pivot: [480, 170],
      svg: shaded(BANGS, 'url(#hair)', INK.hair,
        `${patch('M390 220 L560 130 L585 160 C520 160 450 196 420 232Z', '#8c3424', 0.5)}${nib([412, 250], [420, 290], [402, 326], 6, '#8c3424', 0.55)}${nib([566, 210], [574, 260], [560, 300], 5, '#b04a2a', 0.5)}
         ${nib([402, 224], [398, 260], [408, 290], 3.4, '#ffb87a', 0.6)}${nib([446, 212], [462, 196], [486, 180], 3.4, '#ffc58c', 0.65)}${nib([500, 224], [496, 206], [506, 182], 3.4, '#ffc58c', 0.7)}${nib([544, 212], [532, 198], [528, 178], 3.4, '#ffc58c', 0.7)}${nib([572, 230], [570, 210], [564, 188], 2.8, '#ffd6a0', 0.7)}`, 4),
    },
    {
      name: 'hat',
      parent: 'head',
      box: [245, 10, 455, 230],
      pivot: [440, 170],
      svg: `
        ${shaded(outline('258,228! 310,176 370,146 450,120 540,100 620,100 668,124 688,166! 640,146 590,146 540,158 480,176 420,198 350,220 300,230!'), 'url(#brim)', INK.straw,
          `${patch('M330 200 C420 150 500 126 590 116 C510 146 420 172 340 204Z', '#b98438', 0.55)}${['M258 228 L300 230 L350 220 L420 198 L480 176 L540 158 L590 146 L640 146 L688 166'].map((edge) => line(edge, INK.gold, 18) + line(edge, '#c63a45', 12) + line(edge, '#ee766a', 5.4)).join('')}`)}
        ${shaded(outline('376,172! 380,140 374,108 360,84 370,44! 392,28 418,24 446,34 478,60 508,96 540,126! 470,140!'), 'url(#hat)', INK.straw,
          `${patch('M366 50 C404 90 414 130 398 176 L366 176 L354 80Z', '#b98438', 0.5)}${patch('M424 22 L450 34 L484 62 L545 126 L520 118 C496 84 470 56 424 22Z', '#fffbe6', 0.55)}${nib([396, 46], [384, 86], [396, 126], 6, '#b98438', 0.55)}${sparkle(466, 88, 8, '#fffbe6')}${sparkle(446, 66, 5, '#fffbe6')}`)}
        ${shaded(outline('374,178! 382,150! 440,128 490,112 526,106! 546,128! 500,138 440,154!'), '#cc3f48', INK.wine,
          `${patch('M370 180 C430 154 490 134 552 126 L546 118 C480 128 420 146 370 168Z', INK.wine, 0.5)}${nib([436, 136], [484, 118], [522, 111], 2.8, '#ffb3a4', 0.8)}`, 4)}
        <g transform="translate(424 144) rotate(-24)">${shaded(crescent(31, 23, 15), 'url(#gold)', INK.gold, `${patch('M-34 2 H-14 Q-8 26 24 26 V36 H-34Z', '#a9692c', 0.45)}${nib([-24, -6], [-18, -22], [2, -27], 2.6, '#fffbe0', 0.9)}`, 4.5)}</g>${star(436, 140, 11, `fill="#fff0be" stroke="${INK.gold}" stroke-width="3.5" stroke-linejoin="round"`)}`,
    },
    {
      name: 'hatTip',
      parent: 'hat',
      box: [215, 10, 190, 200],
      pivot: [376, 72],
      svg: `
        <path d="M250 118 V152" stroke="${INK.gold}" stroke-width="5"/><path d="M250 118 V152" stroke="#f0bb62" stroke-width="2"/>
        ${star(250, 172, 22, `fill="url(#gold)" stroke="${INK.gold}" stroke-width="4" stroke-linejoin="round"`)}
        ${shaded(TAIL, 'url(#hat)', 'none', `${patch('M250 122 C256 84 284 76 300 82 C324 84 340 64 366 72 L390 112 L300 110Z', '#b98438', 0.5)}${nib([368, 34], [330, 40], [312, 60], 5, '#fffbe6', 0.6)}${nib([298, 58], [274, 64], [262, 88], 4, '#fffbe6', 0.55)}${nib([308, 50], [318, 64], [316, 84], 4, '#b98438', 0.65)}`)}
        <path d="${TAIL}" fill="none" stroke="${INK.straw}" stroke-width="5" stroke-linejoin="round" pathLength="100" stroke-dasharray="81 19"/>`,
    },
    {
      name: 'staffArm',
      box: [530, 70, 410, 910],
      pivot: [572, 412],
      svg: `
        <circle cx="828" cy="182" r="100" fill="url(#halo)"/>
        ${moved(HOLD, pieces.staff + pieces.moon)}
        ${his.thumb}
        ${shaded(outline('604,478! 636,476 668,484 696,486! 698,530! 664,526 600,526!'), 'url(#jacket)', INK.wine, patch('M600 508 H700 V540 H600Z', RED_SHADE, 0.5))}
        ${shaded(outline('546,396 566,388 586,398 608,424 624,452 628,480 620,508 606,526! 578,522 558,498 546,460 540,424!'), 'url(#jacket)', INK.wine, `${patch('M540 440 C560 490 584 506 624 506 L610 536 L566 528Z', RED_SHADE, 0.5)}${nib([586, 478], [600, 466], [618, 466], 4, INK.wine, 0.5)}`)}
        ${pieces.fist}
        ${shaded(outline('660,474! 684,478 702,476! 708,506 704,540! 682,542 656,536! 662,506!'), 'url(#wool)', INK.wool, patch('M650 514 H712 V546 H650Z', '#a98699', 0.4), 4)}`,
    },
    {
      name: 'swirl',
      parent: 'staffArm',
      box: [650, 60, 330, 420],
      pivot: [785, 310],
      svg: `
        ${swirl(790, 330, 100, 40, 100, 262, 6, WARM)}
        ${swirl(790, 328, 102, 40, -46, 82, 6, WARM)}
        ${swirl(778, 392, 58, 28, -50, 96, 5, WARM)}
        ${sparkle(930, 116, 30, '#fff6dc')}${sparkle(944, 206, 10)}${sparkle(730, 118, 14, '#fff6dc')}${sparkle(836, 446, 12)}${sparkle(672, 300, 10, '#fff6dc')}`,
    },
    {
      name: 'orb',
      parent: 'staffArm',
      box: [760, 80, 150, 160],
      pivot: [830, 182],
      svg: moved(HOLD, crystal(ROSE, INK.crystal)),
    },
    {
      // The near half of her collar and the bow. It hides the shoulder joint of the staff arm.
      name: 'flap',
      box: [430, 310, 205, 150],
      pivot: [510, 370],
      svg: `
        ${shaded(outline('486,384! 512,364 530,322! 564,342 598,370 624,404! 596,430 560,444 526,448! 504,414!'), 'url(#wool)', INK.wool, `${patch('M486 384 L540 390 L530 450Z', '#a98699', 0.25)}${line('M498 390 C508 412 516 424 530 434 C562 430 590 418 610 402', '#c63a45', 6)}`)}
        ${BOW.map((shape) => shaded(outline(shape), '#f2b84a', INK.gold, patch('M440 396 L487 388 L534 396 L520 412 H454Z', '#c27d1e', 0.5), 4)).join('')}
        <path transform="translate(484 389) rotate(-25)" d="${crescent(15, 11.4, 7.5)}" fill="#fff0c0" stroke="${INK.gold}" stroke-width="3.5" stroke-linejoin="round"/>`,
    },
  ],
}
