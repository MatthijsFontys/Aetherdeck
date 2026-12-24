import { light, outline } from './mage'
import { INK } from './mage-girl'
import { HAND, LEG_L, LEG_R, LEG_SHADE, SOLES, STAFF, bootL, bootR, bow, dressed, drawn, fist, headUnder, line, neck, painted, skirt } from './mage-girl-outfits'
import { nib, patch, shaded } from './rig'

// Outfit C. A summer witch: a long sky-blue dress with big puff sleeves, a corset belt with potions, and flowers on a straw hat.

const BLUE = '#24527e'
const CREAM = '#7a6a78'
const BROWN = '#5a3218'
const DARK = '#2f78b4'
const SKY = skirt({ waist: [414, 542, 545], left: [280, 792], right: [652, 776], waves: 7, depth: 13 })
const SLIP = skirt({ waist: [420, 538, 560], left: [292, 818], right: [640, 802], waves: 10, depth: 9 })

/** The gradients of her straw hat. */
export const STRAW = [
  light('hat', [310, 170, 520, 40], [[0, '#e2b45c'], [0.5, '#f7d98a'], [1, '#fff0b8']]),
  light('brim', [260, 230, 680, 120], [[0, '#e2b45c'], [0.5, '#f8dc90'], [1, '#fff3c4']]),
  light('under', [280, 270, 660, 150], [[0, '#c98f48'], [0.5, '#b97d3a'], [1, '#edc478']]),
].join('')
export const straw = { '#1b2150': '#7a5424', '#1f2b66': '#b98438', '#a9bbf6': '#fffbe6' }

const flower = (x: number, y: number, size: number, petal: string, dark: string) => `
  <g transform="translate(${x} ${y}) scale(${size})">${[0, 72, 144, 216, 288].map((turn) => `<ellipse cy="-13" rx="9.5" ry="12" transform="rotate(${turn})" fill="${petal}" stroke="${dark}" stroke-width="${3.4 / size}"/>`).join('')}<circle r="7.5" fill="#ffd257" stroke="#a86a1c" stroke-width="${3 / size}"/></g>`
const leaf = (x: number, y: number, turn: number) => `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0 0 C8 -14 26 -16 38 -4 C26 8 10 10 0 0Z" fill="#6fbf5a" stroke="#2f6b34" stroke-width="3.5" stroke-linejoin="round"/>`

const bottle = (x: number, y: number, turn: number, color: string, dark: string) => `
  <g transform="translate(${x} ${y}) rotate(${turn})">${line('M0 -16 V-30', BROWN, 5)}
    ${shaded('M-6 -14 H6 V-2 C18 4 18 30 0 30 C-18 30 -18 4 -6 -2Z', '#eefaff', dark, `<path d="M-20 8 Q0 3 20 8 V34 H-20Z" fill="${color}"/>${nib([-9, 6], [-12, 16], [-7, 24], 2.5, '#fff', 0.9)}`, 4)}<path d="M-6 -20 H6 V-13 H-6Z" fill="#c98a4c" stroke="${BROWN}" stroke-width="3"/></g>`

const dots = (spots: [number, number][]) => spots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff8e6"/>`).join('')
/** A soft fold at the top of her low boots. */
const cuff = (shape: string) => shaded(outline(shape), '#f3d9a8', BROWN, '', 4)
const puff = (shape: string, folds: string) => shaded(outline(shape), 'url(#puff)', CREAM, folds)

export const summerWitchArt = dressed({
  defs: [
    STRAW,
    light('sky', [290, 0, 660, 0], [[0, '#4fa3dc'], [0.55, '#7cc6f0'], [1, '#a3dcf8']]),
    light('gauze', [60, 800, 640, 420], [[0, '#c4f0e6'], [0.6, '#a5e0dc'], [1, '#d4f6ee']]),
    light('puff', [250, 0, 650, 0], [[0, '#ecdfe0'], [0.4, '#fffaf0'], [1, '#fffdf6']]),
    light('corset', [404, 0, 552, 0], [[0, '#8f5a30'], [0.55, '#bd8048'], [1, '#d09a5e']]),
    light('tights', [370, 0, 590, 0], [[0, '#4a5fae'], [0.5, '#6f88d8'], [1, '#6480d0']]),
    light('suede', [350, 0, 650, 0], [[0, '#b07a42'], [0.5, '#d6a266'], [1, '#e2b47a']]),
  ].join(''),
  parts: {
    hat: `${painted(drawn('hat'), { ...straw, '#dca45c': '#6db8e8', '#ffdd9c': '#a3dcf8', '#a54c84': '#5aaee4', '#f0a9cf': '#d8f2ff', '#3f173a': BLUE })}
      ${leaf(470, 128, -40)}${leaf(500, 140, 10)}${flower(476, 128, 1.15, '#ff9fc0', '#a83e68')}${flower(512, 118, 0.85, '#fff6e6', '#8a6a5a')}`,
    head: headUnder('#7a5424', '#7a4a1c', '#fff0c0'),
    hatTip: painted(drawn('hatTip'), straw),
    cape: shaded(outline('330,400! 280,500 200,580 110,630 50,690! 40,740 74,776 116,772! 130,812 178,826 216,804! 250,846 310,848 344,818! 400,850 470,850 510,820! 560,846 620,836 646,798! 690,808 734,784 746,740! 690,690 640,570 590,400!'), 'url(#gauze)', '#4b8f94',
      `${patch('M340 400 H590 L640 800 H330 Z', '#3f8f9c', 0.4)}${nib([270, 520], [190, 640], [100, 720], 8, '#fff', 0.7)}${nib([300, 600], [240, 720], [196, 790], 7, '#5fb0b4', 0.5)}${nib([640, 600], [680, 700], [700, 770], 7, '#fff', 0.7)}${line('M50 690 C40 740 74 776 116 772 C130 812 178 826 216 804 C250 846 310 848 344 818 C400 850 470 850 510 820 C560 846 620 836 646 798 C690 808 734 784 746 740', '#fffbe6', 13)}`),
    legL: `
      ${shaded(outline(LEG_L), 'url(#tights)', '#2a3a78', LEG_SHADE + dots([[392, 850], [418, 868], [394, 892], [414, 912]]))}
      ${bootL(936, 'url(#suede)', BROWN, SOLES)}${cuff('368,924! 398,934 428,924! 430,950! 398,962 366,950!')}`,
    legR: `
      ${shaded(outline(LEG_R), 'url(#tights)', '#2a3a78', LEG_SHADE + dots([[530, 852], [560, 844], [548, 880], [570, 892], [546, 912]]))}
      ${bootR(936, 'url(#suede)', BROWN, SOLES)}${cuff('522,930! 556,934 592,920! 598,946! 562,960 526,956!')}`,
    body: `
      ${shaded(SLIP.shape, 'url(#puff)', CREAM, SLIP.folds('#b9a3b4', 5, 0.6))}
      ${shaded(SKY.shape, 'url(#sky)', BLUE, `${SKY.folds(DARK, 9, 0.5)}${patch('M416 540 L286 780 L350 806 L440 580Z', DARK, 0.35)}${patch('M400 540 H560 V590 Q480 616 396 596Z', BLUE, 0.35)}${nib([540, 600], [590, 690], [606, 760], 6, '#e6f8ff', 0.6)}${line(SKY.hem, '#fffaf0', 26)}${line(SKY.hem, '#ffb3cc', 5)}`)}
      ${flower(388, 742, 0.6, '#fff6e6', '#5a8ab4')}${flower(470, 772, 0.6, '#fff6e6', '#5a8ab4')}${flower(556, 756, 0.6, '#fff6e6', '#5a8ab4')}
      ${shaded(outline('440,342! 396,356 372,384! 392,430 404,484! 478,498 552,484! 562,430 580,384! 560,356 530,342!'), 'url(#sky)', BLUE, `${patch('M360 350 H410 C400 400 420 450 420 500 L390 490Z', DARK, 0.45)}${nib([540, 420], [534, 450], [534, 476], 4, '#e6f8ff', 0.6)}`)}
      ${shaded(outline('400,474! 440,484 478,490 520,484 556,474! 544,512 546,552! 480,570 412,552! 414,512!'), 'url(#corset)', BROWN, `${patch('M396 470 H430 C428 510 432 540 434 574 H400Z', '#5a2f16', 0.4)}${nib([520, 494], [514, 522], [518, 550], 3, '#f6d29a', 0.7)}`)}
      ${line('M466 498 L496 512 M496 498 L466 512 M466 520 L496 534 M496 520 L466 534 M466 542 L496 556 M496 542 L466 556', '#fff3d0', 4.5)}
      ${bottle(508, 592, 3, '#ff8fb8', '#a83e68')}${bottle(537, 587, -8, '#8fe07a', '#3f7a3a')}${bottle(480, 594, 8, '#b99aff', '#5a3fa0')}`,
    armBack: `
      ${HAND}
      ${shaded(outline('326,440! 302,466 284,500 274,526 278,546 296,555 336,562 382,572! 388,546 384,526! 350,522 318,508! 330,488 348,454!'), 'url(#skin)', INK.skin, `${patch('M268 526 C284 548 330 550 390 554 L390 580 L268 570Z', '#e0946f', 0.5)}${patch('M290 440 H360 V500 H280Z', '#cf8263', 0.4)}${nib([316, 508], [308, 514], [306, 524], 2, INK.skin, 0.8)}`, 4)}
      ${shaded(outline('352,518! 364,522 374,522! 376,546 370,572! 360,572 348,566! 354,544!'), 'url(#sky)', BLUE, '', 4)}
      ${puff('360,358! 312,362 270,392 248,434 254,474 276,490! 312,506 346,500! 372,478 388,440 396,392!', `${patch('M270 380 C262 430 268 470 296 506 L240 490 L240 420Z', '#b092a6', 0.4)}${nib([290, 486], [292, 460], [306, 436], 5, '#a98699', 0.6)}${nib([318, 494], [322, 470], [334, 448], 5, '#a98699', 0.6)}${nib([344, 370], [320, 384], [304, 404], 5, '#c2a4b2', 0.55)}`)}
      ${shaded(outline('274,482! 312,496 346,492! 350,500 346,510! 308,514 268,498! 268,488'), 'url(#sky)', BLUE, '', 4)}`,
    collar: `
      ${neck('#fff8e8', CREAM)}
      ${shaded(outline('444,322! 416,336 396,356 390,382! 412,402 440,408 464,404! 478,396 486,384! 462,364!'), 'url(#puff)', CREAM, patch('M386 376 L470 410 L466 392 C440 384 424 360 430 326Z', '#a98699', 0.35))}`,
    staffArm: `
      ${STAFF}
      ${shaded(outline('566,456! 566,484 576,508 594,524 644,528 698,530! 698,488! 668,486 640,482 622,474! 622,448!'), 'url(#skin)', INK.skin, `${patch('M556 440 H630 V484 C610 500 590 500 560 490Z', '#cf8263', 0.4)}${patch('M564 498 C584 514 640 514 700 512 L700 540 L570 535Z', '#e0946f', 0.5)}`, 4)}
      ${fist('#ffdcbc')}
      ${shaded(outline('680,480! 692,480 704,474! 712,500 706,536! 694,536 680,534! 684,506!'), 'url(#sky)', BLUE, '', 4)}
      ${puff('544,366! 580,358 618,374 644,406 652,444 640,466! 604,488 564,488! 546,460 536,410!', `${patch('M540 400 C550 450 580 480 640 474 L620 500 L556 500Z', '#b092a6', 0.35)}${nib([586, 482], [588, 456], [600, 436], 5, '#a98699', 0.6)}${nib([614, 474], [614, 450], [624, 430], 5, '#a98699', 0.6)}`)}
      ${shaded(outline('562,480! 600,480 640,458! 648,466 646,476! 604,498 562,498! 556,490'), 'url(#sky)', BLUE, '', 4)}`,
    flap: `
      ${shaded(outline('486,384! 512,364 530,322! 556,338 574,360 578,384! 556,402 530,408 508,404! 494,396!'), 'url(#puff)', CREAM, '')}
      ${bow(487, 392, 0.85, '#ff9fc0', '#d8628e', '#8a3458')}`,
  },
})
