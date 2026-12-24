import { light, outline } from './mage'
import { ARM_BACK, ARM_FRONT, FOREARM_BACK, FOREARM_FRONT, HAND, LEG_L, LEG_R, LEG_SHADE, SOLES, STAFF, bootL, bootR, bow, crescentPath, dressed, drawn, fist, headUnder, line, neck, painted, skirt } from './mage-girl-outfits'
import { nib, patch, shaded, star } from './rig'

// Outfit B. A moon scholar in red: a cropped jacket with a wide collar, a pleated check skirt, and a satchel full of scrolls. No cape.

const WINE = '#4f1220'
const CREAM = '#7a5a4c'
const BROWN = '#43210f'
const DARK = '#6d1426'
const SCHOOL = skirt({ waist: [416, 542, 536], left: [318, 708], right: [628, 694], waves: 10, depth: 7, pleats: true })

const colors = { '#1b2150': WINE, '#1f2b66': DARK, '#a9bbf6': '#ff9d8c' }

const pattern = (spots: [number, number][]) => spots.map(([x, y], i) => (i % 2 ? star(x, y, 7, 'fill="#ffe7b0"') : `<path transform="translate(${x} ${y}) rotate(-25)" d="${crescentPath(12)}" fill="#ffd071"/>`)).join('')

/** Woollen socks that fold over her boots. */
const sock = (shape: string) => shaded(outline(shape), 'url(#wool)', CREAM, '', 4)
const laces = (x: number, y: number) => line(`M${x - 9} ${y} L${x + 11} ${y + 9} M${x - 8} ${y + 18} L${x + 12} ${y + 27} M${x - 7} ${y + 36} L${x + 13} ${y + 44}`, '#ffd98f', 4)

const check = `
  <g opacity=".85">${[0, 1, 2].map((i) => line(`M250 ${590 + i * 46} Q470 ${634 + i * 46} 690 ${582 + i * 46}`, '#b3303f', 9)).join('')}${[0, 1, 2].map((i) => line(`M250 ${604 + i * 46} Q470 ${648 + i * 46} 690 ${596 + i * 46}`, '#fff3d6', 3.5)).join('')}</g>`

export const moonScholarArt = dressed({
  defs: [
    light('hat', [310, 170, 520, 40], [[0, '#9c1f33'], [0.5, '#c63a45'], [1, '#e8695f']]),
    light('brim', [260, 230, 680, 120], [[0, '#9c1f33'], [0.5, '#cc3f48'], [1, '#ee766a']]),
    light('under', [280, 270, 660, 150], [[0, '#7a4a2c'], [0.5, '#6b3d24'], [1, '#b57d48']]),
    light('jacket', [300, 0, 640, 0], [[0, '#a3243a'], [0.55, '#cc3f48'], [1, '#e05e58']]),
    light('camel', [310, 0, 640, 0], [[0, '#cf9a55'], [0.55, '#ecc07c'], [1, '#f6d596']]),
    light('wool', [360, 0, 620, 0], [[0, '#e8d8c2'], [0.5, '#fff8e8'], [1, '#fffaf0']]),
    light('tights', [370, 0, 590, 0], [[0, '#4a2230'], [0.5, '#743848'], [1, '#6a3040']]),
    light('shoe', [350, 0, 650, 0], [[0, '#7a4424'], [0.5, '#a5673a'], [1, '#b97a48']]),
    light('satchel', [540, 560, 650, 670], [[0, '#c98a4c'], [1, '#99602f']]),
  ].join(''),
  parts: {
    hat: painted(drawn('hat'), { ...colors, '#a54c84': '#f0c98c', '#f0a9cf': '#fff6de', '#3f173a': '#7a4a24' }),
    head: headUnder(WINE, '#3a1c0e', '#e0b080'),
    hatTip: painted(drawn('hatTip'), colors),
    cape: '',
    legL: `
      ${shaded(outline(LEG_L), 'url(#tights)', '#33121e', LEG_SHADE + pattern([[404, 762], [430, 738], [416, 818], [394, 794], [396, 860], [420, 868]]))}
      ${bootL(912, 'url(#shoe)', BROWN, SOLES + laces(398, 928))}${sock('368,896! 398,906 432,896! 432,920! 398,930 368,920!')}`,
    legR: `
      ${shaded(outline(LEG_R), 'url(#tights)', '#33121e', LEG_SHADE + pattern([[526, 752], [556, 734], [548, 806], [524, 786], [540, 862], [564, 852]]))}
      ${bootR(912, 'url(#shoe)', BROWN, SOLES + laces(566, 926))}${sock('514,900! 548,906 586,892! 590,916! 554,930 518,924!')}`,
    body: `
      ${shaded(SCHOOL.shape, 'url(#camel)', BROWN, `${check}${SCHOOL.points.slice(1, -1).map(([x, y], i) => patch(`M${416 + 14 * (i + 1)} 546 L${x} ${y} L${x - 13} ${y + 9} L${412 + 14 * (i + 1)} 546Z`, '#6b3d1c', 0.42)).join('')}${patch('M400 530 H560 V570 Q480 590 390 574Z', '#6b3d1c', 0.4)}`)}
      ${shaded(outline('440,350! 420,420 424,490 430,548! 480,560 532,548! 540,490 548,420 530,350!'), 'url(#wool)', CREAM, `${patch('M420 380 H560 V446 Q490 470 420 446Z', '#a98699', 0.4)}${line('M486 440 V552', '#c9b29c', 3)}${[466, 494, 522].map((y) => `<circle cx="486" cy="${y}" r="4" fill="#d8a24c" stroke="${CREAM}" stroke-width="2"/>`).join('')}`)}
      ${shaded(outline('414,526! 478,540 540,526! 543,549! 480,564 412,551!'), 'url(#satchel)', BROWN, patch('M410 544 Q478 560 545 542 V580 H410Z', '#5a2f16', 0.45), 4)}
      ${shaded(outline('440,340! 392,356 354,378! 366,420 384,460 392,506! 420,516 446,506! 458,470 462,420 470,386!'), 'url(#jacket)', WINE, `${patch('M350 370 L400 366 C394 420 410 470 416 520 L386 510Z', DARK, 0.45)}${line('M392 506 C420 516 430 512 446 506 C458 470 462 420 470 386', '#ffd98f', 8)}`)}
      ${shaded(outline('500,386! 508,420 512,470 524,506! 548,514 566,502! 568,460 580,420 592,384! 566,360 530,340!'), 'url(#jacket)', WINE, `${line('M500 386 C508 420 512 470 524 506 C540 514 552 512 566 502', '#ffd98f', 8)}${nib([560, 440], [552, 470], [552, 494], 4, '#ff9d8c', 0.6)}`)}
      ${[432, 464].map((y) => `<circle cx="${450 - (y - 432) * 0.15}" cy="${y}" r="6" fill="#ffd98f" stroke="#7a4a24" stroke-width="3"/>`).join('')}
      <path d="M384 372 Q500 470 590 590" fill="none" stroke="${BROWN}" stroke-width="17"/><path d="M384 372 Q500 470 590 590" fill="none" stroke="#b67a40" stroke-width="9"/>
      ${[[572, 540, -16], [594, 532, 4], [616, 542, 20]].map(([x, y, turn], i) => `<g transform="translate(${x} ${y}) rotate(${turn})">${shaded('M-10 0 H10 V56 H-10Z', i === 1 ? '#ffe9bd' : '#fff8e6', CREAM, patch('M-12 0 H-4 V60 H-12Z', '#c79c62', 0.4), 4)}<ellipse rx="10" ry="4.5" fill="#f3d9a4" stroke="${CREAM}" stroke-width="3.5"/>${line('M-10 22 H10', '#c63a45', 6)}</g>`).join('')}
      ${shaded(outline('544,574! 594,582 644,570! 650,620 644,660! 596,672 552,664! 542,620!'), 'url(#satchel)', BROWN, patch('M538 640 H656 V680 H538Z', '#5a2f16', 0.4))}
      ${shaded(outline('540,570! 594,580 648,566! 650,600 636,620! 596,632 556,624! 542,604!'), '#b67a40', BROWN, nib([552, 582], [596, 592], [638, 578], 3, '#f6d29a', 0.8))}
      <path transform="translate(594 624) rotate(-25)" d="${crescentPath(17)}" fill="#ffdc84" stroke="#7a4a24" stroke-width="4" stroke-linejoin="round"/>`,
    armBack: `
      ${HAND}
      ${shaded(outline(FOREARM_BACK), 'url(#jacket)', WINE, patch('M270 536 C320 550 350 552 390 552 L390 580 L270 570Z', DARK, 0.5))}
      ${shaded(outline(ARM_BACK), 'url(#jacket)', WINE, `${patch('M310 400 C276 450 266 500 290 556 L250 550 L250 480Z', DARK, 0.5)}${nib([330, 456], [316, 480], [304, 496], 4, WINE, 0.5)}${nib([284, 500], [300, 506], [308, 524], 4, WINE, 0.5)}`)}
      ${shaded(outline('348,512! 370,518 390,518! 394,548 388,580! 364,580 342,572! 350,544!'), 'url(#wool)', CREAM, patch('M340 552 H396 V584 H340Z', '#a98699', 0.4), 4)}`,
    collar: `
      ${neck('#fff8e8', CREAM)}
      ${shaded(outline('444,322! 400,336 356,362 324,396! 352,430 400,446 446,448! 470,414 486,384! 462,364!'), 'url(#wool)', CREAM, `${patch('M320 390 L450 452 L446 420 C410 400 390 370 396 330Z', '#a98699', 0.35)}${line('M338 398 C366 422 400 432 440 434 C456 412 466 398 474 386', '#c63a45', 6)}`)}`,
    staffArm: `
      ${STAFF}
      ${shaded(outline(FOREARM_FRONT), 'url(#jacket)', WINE, patch('M600 508 H700 V540 H600Z', DARK, 0.5))}
      ${shaded(outline(ARM_FRONT), 'url(#jacket)', WINE, `${patch('M540 440 C560 490 584 506 624 506 L610 536 L566 528Z', DARK, 0.5)}${nib([586, 478], [600, 466], [618, 466], 4, WINE, 0.5)}`)}
      ${fist('#fff3dc')}
      ${shaded(outline('660,474! 684,478 702,476! 708,506 704,540! 682,542 656,536! 662,506!'), 'url(#wool)', CREAM, patch('M650 514 H712 V546 H650Z', '#a98699', 0.4), 4)}`,
    flap: `
      ${shaded(outline('486,384! 512,364 530,322! 564,342 598,370 624,404! 596,430 560,444 526,448! 504,414!'), 'url(#wool)', CREAM, `${patch('M486 384 L540 390 L530 450Z', '#a98699', 0.25)}${line('M498 390 C508 412 516 424 530 434 C562 430 590 418 610 402', '#c63a45', 6)}`)}
      ${bow(487, 388, 0.8, '#f2b84a', '#c27d1e', '#7a4a24')}
      <path transform="translate(484 389) rotate(-25)" d="${crescentPath(15)}" fill="#fff0c0" stroke="#7a4a24" stroke-width="3.5" stroke-linejoin="round"/>`,
  },
})
