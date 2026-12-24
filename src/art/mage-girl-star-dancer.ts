import { light, outline } from './mage'
import { ARM_BACK, ARM_FRONT, HAND, LEG_L, LEG_R, LEG_SHADE, SOLES, STAFF, bow, dressed, drawn, fist, headUnder, line, neck, painted, skirt } from './mage-girl-outfits'
import { nib, patch, shaded, star } from './rig'

// Outfit A. A bright violet dancer: a layered skirt with a starry hem, bell sleeves, long golden ribbons and striped tights.

const PLUM = '#3b1a66'
const GOLD = '#8a5312'
const CREAM = '#7a6a9a'
const DARK = '#4a2488'

const layer = (waves: number, y: number, spread: number) => skirt({ waist: [418, 540, 540], left: [312 - spread, y], right: [628 + spread, y - 14], waves, depth: 11 })
const [bottom, middle, top] = [layer(9, 738, 34), layer(8, 700, 22), layer(7, 655, 2)]

const stripes = (left: number, right: number, tilt: number) =>
  Array.from({ length: 12 }, (_, i) => line(`M${left} ${712 + i * 30} Q${(left + right) / 2} ${728 + i * 30} ${right} ${712 + i * 30 + tilt}`, '#9a78e8', 14)).join('')

/** A wide sleeve that falls open at her wrist, with a golden edge around the opening. */
const bell = (shape: string, opening: string, folds: string) => `
  ${shaded(outline(shape), 'url(#lilac)', PLUM, folds)}
  ${shaded(outline(opening), '#3d1d7a', GOLD, '', 13)}${line(outline(opening), '#ffd257', 7)}`

const shoe = (shape: string) => shaded(outline(shape), 'url(#violet)', PLUM, SOLES)
/** Ribbons that cross around her ankle. */
const ribbons = (x: number, y: number) => ['#8a5312', '#ffd257'].map((color, i) => line(`M${x - 17} ${y} L${x + 17} ${y + 26} M${x + 18} ${y} L${x - 16} ${y + 26}`, color, i ? 5 : 9)).join('')

const mantle = { '#1b2150': PLUM, '#1f2b66': DARK, '#24306f': DARK, '#8ea2e6': '#d8c2ff', '#a9bbf6': '#e2d0ff' }

export const starDancerArt = dressed({
  defs: [
    light('hat', [310, 170, 520, 40], [[0, '#5b32b0'], [0.5, '#7a4fd8'], [1, '#a582f2']]),
    light('brim', [260, 230, 680, 120], [[0, '#5b32b0'], [0.5, '#8055dc'], [1, '#ad8cf5']]),
    light('under', [280, 270, 660, 150], [[0, '#d99a35'], [0.5, '#c98524'], [1, '#ffd36a']]),
    light('mantle', [300, 450, 600, 320], [[0, '#5b32b0'], [0.6, '#7f54dc'], [1, '#9c78ec']]),
    light('violet', [300, 0, 640, 0], [[0, '#5f36b8'], [0.55, '#7f54dc'], [1, '#9670ea']]),
    light('lilac', [240, 0, 700, 0], [[0, '#a78be6'], [0.55, '#c4aef6'], [1, '#d8c8ff']]),
    light('petticoat', [280, 0, 660, 0], [[0, '#e6dcf6'], [0.55, '#fffaf2'], [1, '#fffdf8']]),
    light('ribbon', [180, 860, 640, 480], [[0, '#f0a72c'], [0.6, '#ffc945'], [1, '#ffe07a']]),
    light('tights', [370, 0, 590, 0], [[0, '#e3d8f6'], [0.5, '#fffaf4'], [1, '#f3ebfc']]),
  ].join(''),
  parts: {
    hat: `${painted(drawn('hat'), { ...mantle, '#a54c84': '#f2b233', '#f0a9cf': '#fff0b0', '#3f173a': GOLD })}${bow(520, 112, 1.25, '#ffcf4f', '#d98a1f', GOLD)}${star(520, 112, 12, `fill="#fff0b0" stroke="${GOLD}" stroke-width="4" stroke-linejoin="round"`)}`,
    head: headUnder(PLUM, '#8a4d10', '#fff0b0'),
    hatTip: painted(drawn('hatTip'), mantle),
    cape: '', // the short one over her shoulders is enough
    legL: `
      ${shaded(outline(LEG_L), 'url(#tights)', CREAM, stripes(356, 474, 0) + LEG_SHADE)}
      ${ribbons(398, 958)}${shoe('377,986! 366,1002 352,1022 349,1038 362,1050 386,1052 406,1046 415,1028 414,1002 414,986! 395,1002!')}${bow(396, 1004, 0.42, 'url(#ribbon)', '#d98a1f', GOLD)}`,
    legR: `
      ${shaded(outline(LEG_R), 'url(#tights)', CREAM, stripes(484, 606, 0) + LEG_SHADE)}
      ${ribbons(566, 950)}${shoe('541,982! 540,1017! 559,1020 563,1008! 582,1014 602,1026 628,1031 650,1025 649,1010 632,997 604,972! 574,996!')}${bow(577, 998, 0.42, 'url(#ribbon)', '#d98a1f', GOLD)}`,
    body: `
      ${shaded(bottom.shape, 'url(#petticoat)', CREAM, `${bottom.folds('#b9a8d6', 6, 0.6)}${patch('M300 540 H640 V700 Q470 742 290 716Z', '#7b62b4', 0.35)}`)}
      ${shaded(middle.shape, 'url(#lilac)', PLUM, `${middle.folds('#7f5fc4', 6, 0.55)}${patch('M300 540 H640 V662 Q470 706 300 676Z', DARK, 0.35)}${line(middle.hem, '#fff4d0', 9)}`)}
      ${shaded(top.shape, 'url(#violet)', PLUM, `${top.folds(DARK, 7, 0.6)}${patch('M400 530 H560 V566 Q480 590 400 572Z', '#2f1262', 0.4)}${patch('M420 540 L300 660 L350 690 L436 570Z', DARK, 0.3)}${line(top.hem, GOLD, 21)}${line(top.hem, '#ffd257', 15)}
        ${[[356, 640], [404, 622], [452, 652], [510, 630], [560, 644], [596, 616]].map(([x, y], i) => star(x, y, i % 2 ? 8 : 12, 'fill="#fff0b0"')).join('')}`)}
      ${shaded(outline('396,385! 394,430 402,470 418,505 420,540! 478,552 536,540! 540,505 554,468 560,430 556,385!'), 'url(#violet)', PLUM,
        `${patch('M390 380 h176 v64 q-60 30 -100 14 q-40 12 -76 0Z', '#2f1262', 0.45)}${patch('M390 420 L420 446 C430 480 436 510 438 556 L410 556Z', DARK, 0.4)}${nib([540, 466], [530, 500], [526, 530], 4, '#d8c2ff', 0.6)}`)}
      ${shaded(outline('458,400! 462,450 470,505 474,540! 494,540! 502,505 514,450 520,400!'), 'url(#petticoat)', CREAM, `${patch('M450 400 H530 V452 H450Z', '#7b62b4', 0.4)}${line('M464 474 L512 492 M512 474 L466 492 M470 500 L508 516 M508 500 L472 516', '#e0a132', 4)}`, 4)}
      ${shaded(outline('414,518! 478,532 540,518! 542,548! 480,564 412,550!'), 'url(#ribbon)', GOLD, patch('M410 540 Q478 556 545 538 V575 H410Z', '#d98a1f', 0.5))}
      ${star(486, 542, 21, `fill="#fff0b0" stroke="${GOLD}" stroke-width="4" stroke-linejoin="round"`)}`,
    armBack: `
      ${shaded(outline(ARM_BACK), 'url(#violet)', PLUM, `${patch('M310 400 C276 450 266 500 290 556 L250 550 L250 480Z', DARK, 0.4)}${patch('M290 360 h110 v84 q-60 14 -120 -6Z', '#2f1262', 0.4)}`)}
      ${bell('270,520! 296,502 336,508 378,518! 388,560 372,622! 340,614 312,602 284,578 264,548!', '380,520! 394,540 392,592 374,622! 362,600 364,548!', `${patch('M258 540 C290 580 330 592 380 596 L376 630 L300 630Z', DARK, 0.35)}${nib([300, 520], [330, 540], [360, 590], 4, DARK, 0.4)}${nib([288, 534], [310, 566], [346, 604], 4, DARK, 0.4)}`)}
      ${HAND}`,
    collar: `
      ${neck('#cfc0ea', CREAM)}
      ${painted(drawn('collar').slice(drawn('collar').indexOf('<clipPath', 1200)), mantle)}`,
    staffArm: `
      ${STAFF}
      ${shaded(outline(ARM_FRONT), 'url(#violet)', PLUM, patch('M530 370 h90 l8 56 C600 440 570 470 530 462Z', '#2f1262', 0.4))}
      ${bell('606,480! 640,474 688,482! 696,530 680,592! 652,580 628,566 606,542 598,514!', '688,482! 704,502 700,560 682,592! 670,568 672,512!', `${patch('M594 520 C620 552 650 562 700 566 L690 600 L620 600Z', DARK, 0.35)}${nib([626, 490], [650, 512], [668, 562], 4, DARK, 0.4)}${nib([614, 504], [632, 536], [654, 574], 4, DARK, 0.4)}`)}
      ${fist('#ffdcbc')}`,
    flap: `
      ${painted(drawn('flap').slice(0, drawn('flap').indexOf('<clipPath', 1500)), mantle)}
      ${bow(488, 384, 1.05, 'url(#ribbon)', '#d98a1f', GOLD)}
      ${star(488, 384, 14, `fill="#fff0b0" stroke="${GOLD}" stroke-width="4" stroke-linejoin="round"`)}`,
  },
  behind: {
    // Long ribbons from her belt, that can swing.
    legR: {
      name: 'ribbons',
      box: [90, 520, 740, 380],
      pivot: [478, 560],
      svg: `
        ${shaded(outline('430,556! 372,590 330,650 300,724 240,780 160,796 104,776! 124,810 108,842! 190,866 290,836 350,764 384,690 440,610!'), 'url(#ribbon)', GOLD, `${patch('M440 550 L440 640 L380 700 L330 690 L390 580Z', '#c97a18', 0.5)}${patch('M100 820 C200 850 290 810 350 700 L380 760 L280 870 L100 860Z', '#d98a1f', 0.5)}${nib([318, 712], [270, 790], [170, 812], 6, '#fff3b8', 0.8)}`)}
        ${shaded(outline('526,556! 588,576 640,626 672,700 720,752 772,760 812,738! 806,776 826,802! 768,832 690,816 636,750 604,676 520,610!'), 'url(#ribbon)', GOLD, `${patch('M520 550 L600 580 L620 690 L560 660Z', '#c97a18', 0.5)}${patch('M600 670 C640 780 720 810 830 780 L820 850 L680 830Z', '#d98a1f', 0.5)}${nib([650, 676], [690, 764], [768, 780], 6, '#fff3b8', 0.8)}`)}`,
    },
  },
})
