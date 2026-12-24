import { INK, defs, hem, light, mageArt, outline, pieces, stitch } from './mage'
import { nib, patch, shaded, type RigArt } from './rig'

// The mage after a won fight, in the same units as the standing one, so that the two can be swapped in place.
// Skeleton: neck (470,318), staff shoulder (556,405) with its elbow at (630,520) and the fist at (742,572),
// staff planted at (716,1034), loose arm from (335,415) to (295,660), feet (352,1040) and (556,1024).

const moved = (transform: string, svg: string) => `<g transform="${transform}">${svg}</g>`
/** A part of the standing mage. */
const standing = (name: string) => mageArt.parts.find((part) => part.name === name)!.svg

type Point = [number, number]
const turned = ([x, y]: Point, degrees: number, [cx, cy]: Point): Point => {
  const a = (degrees * Math.PI) / 180
  const [dx, dy] = [x - cx, y - cy]
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)]
}

const NECK: Point = [470, 318]
/** Lowers his head, so that he looks out from under the brim. */
const BOW = 6
const BOWED = `rotate(${BOW} ${NECK})`
const onHead = (x: number, y: number) => turned([x, y], BOW, NECK)

/** Stands the staff upright, with its tip on the ground. */
const GRIP: Point = [742, 572]
const TILT = -15
const PLANT = `translate(${GRIP}) rotate(${TILT}) translate(-724 -508)`
const onStaff = (x: number, y: number): Point => {
  const [dx, dy] = turned([x - 724, y - 508], TILT, [0, 0])
  return [GRIP[0] + dx, GRIP[1] + dy]
}

const victoryDefs = [
  defs,
  light('capeV', [-90, 800, 340, 440], [[0, '#8a72c0'], [0.5, '#6a57ab'], [1, '#4c4186']]),
  light('liningV', [-40, 0, 640, 0], [[0, '#7a5596'], [0.45, '#5a4379'], [1, '#4c3a72']]),
  light('skirtV', [270, 0, 610, 0], [[0, '#4b4a90'], [0.55, '#6560ac'], [1, '#7a6cba']]),
  light('trousersV', [330, 0, 600, 0], [[0, '#3f3c44'], [0.3, '#5e5a5c'], [0.5, '#4a464c'], [0.8, '#625e5f'], [1, '#55514f']]),
  // Everything under the brim lies in its shadow.
  `<filter id="shade" color-interpolation-filters="sRGB"><feColorMatrix values=".78 0 0 0 .01  0 .74 0 0 .01  0 0 .76 0 .03  0 0 0 1 0"/></filter>`,
].join('')

const DARK = '#241a4a'
const LASH = '#2a1920'
const FACE = '428,190! 428,240 432,263 444,280 466,298 484,308 494,310 505,305 524,287 537,268 543,246 552,190!'

export const mageVictoryArt: RigArt = {
  textureScale: 0.55,
  origin: [445, 1040],
  defs: victoryDefs,
  parts: [
    {
      // The inside of the cape, behind his legs.
      name: 'capeFar',
      box: [-60, 380, 740, 630],
      pivot: [450, 410],
      svg: shaded(
        outline('320,400! 262,560 170,700 70,800 -30,868! 44,880 96,914 128,976! 190,930 256,924 322,980! 380,926 450,914 524,962! 566,900 612,852 664,826! 638,760 650,680 630,540 598,400!'),
        'url(#liningV)', INK.cloth,
        `${patch('M320 400 H600 C630 540 650 700 640 860 C520 850 360 800 240 700 C280 620 310 510 320 400Z', '#33254f', 0.55)}
         ${patch('M280 600 C230 720 130 820 60 876 L128 976 C210 880 290 760 330 640Z', '#8a5a94', 0.4)}
         ${patch('M600 520 C612 640 610 760 656 822 L680 820 L650 520Z', '#7a5596', 0.55)}
         ${nib([270, 660], [190, 780], [70, 862], 8, '#2f2148', 0.6)}${nib([310, 740], [260, 850], [180, 920], 7, '#2f2148', 0.55)}${nib([440, 800], [430, 870], [380, 918], 7, '#2f2148', 0.6)}${nib([540, 780], [552, 860], [526, 940], 6, '#2f2148', 0.6)}`,
      ),
    },
    {
      name: 'legR',
      box: [455, 610, 190, 430],
      pivot: [530, 650],
      svg: `
        ${moved('translate(-6 4)', pieces.boot)}
        ${shaded(outline('466,620! 476,700 486,760 490,806 496,834! 526,842 556,836 574,824! 578,770 584,700 588,620!'), 'url(#trousersV)', INK.dark,
          `${patch('M460 620 h135 v60 q-40 40 -70 34 L470 700Z', '#29262f', 0.6)}${patch('M470 690 C496 740 500 790 512 846 L480 846Z', '#2d2a33', 0.6)}
           ${nib([570, 796], [546, 814], [516, 812], 5, '#29262f', 0.65)}${nib([500, 780], [516, 792], [534, 790], 4, '#29262f', 0.5)}${nib([570, 700], [566, 740], [566, 780], 4, '#8b8584', 0.5)}`)}
        ${moved('translate(-6 4)', pieces.bootCuff)}`,
    },
    {
      name: 'legL',
      box: [280, 610, 210, 450],
      pivot: [400, 650],
      svg: `
        ${shaded(outline('318,840! 320,900 318,944 308,968 308,992 298,1014 288,1032 294,1046! 320,1055 350,1053 368,1044 372,1012 372,990 380,970 378,944 386,900 398,840!'), 'url(#boot)', INK.leather,
          `${patch('M312 840 L342 850 C340 900 336 944 320 982 C308 1006 304 1020 306 1064 L280 1060 L304 960Z', '#45291f', 0.45)}${patch('M312 840 h92 v36 q-46 30 -90 4Z', '#3a211b', 0.6)}
           ${patch('M284 1030 C314 1048 350 1046 376 1030 L374 1064 L284 1064Z', '#3f251d', 0.65)}
           ${nib([310, 972], [342, 960], [378, 974], 4, '#45291f', 0.8)}${nib([306, 1014], [332, 990], [366, 1012], 3.5, '#45291f', 0.6)}${nib([384, 900], [370, 926], [366, 952], 4.5, '#c39074', 0.55)}`)}
        ${shaded(outline('338,620! 332,700 324,760 316,806 312,830! 340,846 376,848 404,838! 420,780 444,710 476,620!'), 'url(#trousersV)', INK.dark,
          `${patch('M335 620 h145 l-14 60 q-60 40 -138 26Z', '#29262f', 0.6)}${patch('M334 690 C344 740 336 800 350 850 L306 846 L320 740Z', '#2d2a33', 0.6)}
           ${nib([398, 806], [370, 826], [336, 820], 5, '#29262f', 0.65)}${nib([328, 786], [346, 802], [366, 802], 4, '#29262f', 0.5)}${nib([430, 712], [412, 752], [400, 790], 4.5, '#8b8584', 0.5)}`)}
        ${shaded(outline('308,816! 304,838 300,862! 334,882 374,884 402,872! 406,852 410,830! 372,844 334,836!'), 'url(#leather)', INK.leather,
          `${patch('M304 812 L332 834 C326 850 326 866 330 886 L296 866Z', '#45291f', 0.45)}${nib([304, 860], [344, 882], [398, 870], 2.8, '#dca982', 0.85)}`)}
        <g fill="url(#gold)" stroke="${INK.gold}" stroke-width="2.5"><circle cx="346" cy="853" r="5.5"/><circle cx="344" cy="868" r="5"/></g>`,
    },
    {
      // The near half of his coat, which moves in the wind.
      name: 'skirt',
      box: [265, 530, 235, 205],
      pivot: [440, 560],
      svg: shaded(outline('392,540! 362,592 322,640 278,672! 326,694 380,716 432,722! 456,660 476,600 488,550!'), 'url(#skirtV)', INK.cloth,
        `${patch('M380 540 h115 v40 q-56 32 -134 28Z', DARK, 0.45)}${patch('M392 540 L278 672 L330 696 C360 650 392 610 416 580Z', DARK, 0.32)}
         ${nib([434, 604], [408, 650], [388, 700], 6, '#37327a', 0.65)}${nib([458, 600], [448, 644], [426, 690], 4, '#a79fe0', 0.55)}
         ${hem('M278 672 C326 690 380 716 432 722 C456 660 476 600 490 550', 8)}${stitch(406, 684, 0.8, 12)}`),
    },
    {
      name: 'body',
      box: [325, 370, 290, 345],
      pivot: [470, 560],
      svg: `
        ${shaded(outline('482,570! 474,620 466,656! 500,684! 533,656! 528,570!'), 'url(#inner)', INK.grey,
          `${patch('M460 560 h80 v36 q-36 24 -80 4Z', '#2d3358', 0.6)}${hem('M466 656 L500 684 L533 656', 7)}`)}
        ${shaded(outline('522,555! 530,620 546,704! 574,692 598,668! 586,618 556,540!'), 'url(#skirtV)', INK.cloth,
          `${patch('M515 540 h60 v38 q-30 24 -56 20Z', DARK, 0.5)}${nib([562, 600], [568, 634], [564, 668], 5, '#37327a', 0.6)}
           ${hem('M520 550 L530 620 L546 704 L574 692 L598 668', 8)}${stitch(565, 656, 0.7, -10)}`)}
        ${pieces.chest}${pieces.strap}${pieces.belt}${pieces.pouch}${pieces.scroll}`,
    },
    {
      // Hangs loose; the cape covers half of it.
      name: 'armBack',
      box: [250, 360, 150, 320],
      pivot: [335, 415],
      svg: standing('armBack'),
    },
    {
      // The outside of the cape, over his loose arm.
      name: 'cape',
      box: [-120, 385, 500, 520],
      pivot: [320, 410],
      svg: shaded(
        outline('300,396! 246,490 164,580 60,646 -78,672! -56,734 -66,784 -98,836! -22,822 30,838 72,890! 140,824 206,744 262,650 306,556 344,470 372,420!'),
        'url(#capeV)', INK.cloth,
        `${patch('M372 420 C330 560 250 700 72 890 L30 836 C150 740 240 610 300 440Z', '#3c3478', 0.45)}
         ${patch('M-78 672 C-20 690 30 690 80 676 C30 720 -10 770 -30 822 L-100 840 L-70 760Z', '#3c3478', 0.28)}
         ${nib([270, 520], [150, 660], [-20, 712], 8, '#a392d8', 0.55)}${nib([240, 620], [160, 740], [70, 800], 6, '#3c3478', 0.6)}${nib([90, 700], [30, 750], [0, 806], 6, '#3c3478', 0.55)}${nib([320, 470], [286, 580], [220, 690], 5, '#a392d8', 0.4)}
         ${hem('M-78 672 C-56 734 -58 780 -98 836 C-30 816 40 830 72 890 C160 810 226 720 262 650 C300 570 330 500 380 410', 10)}
         ${stitch(-24, 768, 1.1, 15)}${stitch(112, 794, 0.8, -10)}`,
      ),
    },
    {
      name: 'staffArm',
      box: [490, 90, 380, 965],
      pivot: [560, 410],
      svg: `
        <circle cx="${onStaff(828, 190)[0]}" cy="${onStaff(828, 190)[1]}" r="86" fill="url(#halo)"/>
        ${moved(PLANT, pieces.staff)}
        ${moved(`translate(${GRIP}) rotate(12) translate(-724 -508)`, pieces.thumb)}
        ${moved('translate(630 520) rotate(-13) scale(-1 1) translate(-293 -516)', pieces.sleeve)}
        ${moved('translate(630 520) rotate(25)', `
          ${shaded(outline('-2,-29! 44,-29 80,-24 100,-21! 102,2 100,23! 66,28 30,32 0,32!'), 'url(#leather)', INK.leather,
            `${patch('M-4 8 C40 14 80 10 104 8 L104 40 L-4 42Z', '#45291f', 0.55)}${nib([32, -24], [58, -22], [88, -17], 3, '#d7a27c', 0.7)}${nib([78, -24], [73, 0], [79, 27], 2.6, INK.leather, 0.9)}`)}
          ${shaded(outline('-12,-40! 6,-46 22,-36! 10,-10 10,18 22,42! 4,46 -12,38! -20,0!'), '#96664f', INK.leather,
            `${patch('M-20 12 L22 12 L24 50 L-20 50Z', '#45291f', 0.5)}${nib([14, -36], [2, -4], [12, 36], 3, '#dba782', 0.75)}`)}`)}
        ${moved(`translate(${GRIP}) rotate(12) translate(-724 -508)`, pieces.fist)}`,
    },
    {
      // Ribbons of magic around the staff.
      name: 'swirl',
      parent: 'staffArm',
      box: [590, 60, 400, 480],
      pivot: onStaff(785, 310),
      svg: moved(PLANT, standing('swirl')),
    },
    {
      name: 'orb',
      parent: 'staffArm',
      box: [690, 100, 160, 250],
      pivot: onStaff(830, 182),
      svg: moved(PLANT, pieces.crystal),
    },
    { name: 'collar', box: [270, 255, 300, 215], pivot: [470, 380], svg: pieces.collar },
    {
      // Hair in the wind, behind his ear.
      name: 'hair',
      box: [270, 190, 190, 160],
      pivot: onHead(420, 240),
      svg: moved(BOWED, shaded(
        outline('424,222! 396,226 366,226 330,240! 356,244 372,248! 352,258 332,276 324,296! 350,282 378,276! 372,292 370,306 376,318! 390,298 410,290 432,292!'),
        '#4a2f2c', INK.hair,
        `${patch('M430 214 C410 240 380 250 350 262 L320 290 L370 320 L436 296Z', '#2c1b1c', 0.5)}${nib([406, 256], [374, 260], [344, 282], 3.4, '#7a5145', 0.6)}`, 4)),
    },
    {
      // The underside of the brim, the hair in the neck and the face, all in the shadow of the hat.
      name: 'head',
      box: [240, 90, 470, 250],
      pivot: NECK,
      svg: moved(BOWED, `
        ${shaded(outline('250,262! 330,232 430,182 545,142 610,127 655,129 680,142 676,166 646,204 606,228 566,244 500,264 412,272 330,278 276,274!'), 'url(#under)', INK.cloth,
          `${patch('M400 278 L420 206 L560 138 L664 128 C644 158 600 188 560 206 L520 266Z', '#30214f', 0.7)}${nib([668, 160], [636, 204], [582, 234], 5, '#c98be0', 0.4)}${nib([268, 266], [320, 276], [390, 268], 3.5, '#7d72bd', 0.5)}`)}
        ${shaded(outline('412,200! 396,224 372,234! 384,238 392,240! 384,250 378,260! 392,256 402,248! 404,264 410,284 424,306! 436,302 446,280 450,220!'), '#4a2f2c', INK.hair,
          `${patch('M405 250 L450 250 L440 310 L415 310Z', '#2c1b1c', 0.6)}${nib([414, 262], [416, 280], [424, 296], 3.5, '#7a5145', 0.6)}`)}
        ${shaded(outline(FACE), 'url(#skin)', INK.skin,
          `${patch('M428 256 C446 282 474 300 494 303 C510 296 526 282 540 262 L545 290 L494 320 L430 290Z', '#e2a27c', 0.55)}
           ${patch('M420 180 H560 V249 C536 256 512 257 498 256 C474 259 450 260 420 254Z', '#8a4660', 0.42)}`, 4)}
        <path d="${outline('438,226 420,219 407,223 401,236 405,250 416,261 432,266 440,262!')}" fill="#cf9c8c"/>
        ${patch('M411 234 C420 228 428 238 428 254 C420 254 416 246 411 234Z', '#96606a', 0.7)}
        <path d="M424 221 C414 217 404 222 401 236 C402 250 414 263 434 268" fill="none" stroke="${INK.skin}" stroke-width="4" stroke-linecap="round"/>
        ${nib([511, 257], [514, 264], [507, 267], 2, '#a86452', 0.9)}`),
    },
    {
      name: 'mouth',
      parent: 'head',
      box: [450, 265, 70, 45],
      pivot: onHead(492, 284),
      svg: moved(BOWED, `${nib([480, 283.5], [494, 283.5], [506, 282], 2, '#8a4638')}${nib([487, 291.5], [494, 292.5], [500, 291], 1.4, '#d08f70', 0.7)}`),
    },
    {
      name: 'eyes',
      parent: 'head',
      box: [435, 205, 130, 70],
      pivot: onHead(495, 240),
      svg: moved(BOWED, `
        ${shaded(outline('449,240! 462,236 476,236.5 490,242! 485,246.5 477,249 465,249 455,246!'), '#dfe2f0', 'none',
          `<ellipse cx="474" cy="241.5" rx="8.6" ry="9.5" fill="url(#iris)" stroke="#1d3a50" stroke-width="2"/><ellipse cx="474.5" cy="242" rx="3.6" ry="4.4" fill="#0f1b2a"/>${patch('M446 228 H494 V243 C480 239.5 464 239 446 242.5Z', '#33415c', 0.5)}<circle cx="478" cy="240.5" r="1.7" fill="#fff"/>`)}
        ${shaded(outline('511,242! 522,237 534,236 546,238! 542,245 535,248.5 525,249 517,246.5!'), '#dfe2f0', 'none',
          `<ellipse cx="528" cy="241.5" rx="7.2" ry="9.5" fill="url(#iris)" stroke="#1d3a50" stroke-width="2"/><ellipse cx="528.5" cy="242" rx="3" ry="4.4" fill="#0f1b2a"/>${patch('M506 228 H552 V239.5 C536 239 522 240.5 510 244.5Z', '#33415c', 0.5)}<circle cx="531" cy="240.5" r="1.5" fill="#fff"/>`)}
        <path d="M443 240 C454 232.5 475 232 492 242.5 C478 238.5 463 237.5 449 240.5Z M509 242.5 C520 233 535 231.5 550 235.5 L549 238.5 C535 236.5 523 238 515 242.5Z" fill="${LASH}" stroke="${LASH}" stroke-width="1.6" stroke-linejoin="round"/>
        ${nib([457, 248.5], [470, 252.5], [484, 248], 1.3, LASH, 0.75)}${nib([518, 248.5], [528, 252], [540, 247.5], 1.3, LASH, 0.75)}`),
    },
    {
      // While he plants the staff.
      name: 'eyesShut',
      parent: 'head',
      hidden: true,
      box: [435, 205, 130, 70],
      pivot: onHead(495, 240),
      svg: moved(BOWED, `<path d="M445 243 C456 250 476 251 491 246 C478 254 456 253 445 243Z M511 246 C522 251 536 249 549 241 C538 252 522 254 511 246Z" fill="${LASH}" stroke="${LASH}" stroke-width="1.6" stroke-linejoin="round"/>`),
    },
    {
      name: 'eyesHurt',
      parent: 'head',
      hidden: true,
      box: [435, 205, 130, 70],
      pivot: onHead(495, 240),
      svg: moved(BOWED, standing('eyesHurt')),
    },
    {
      name: 'brows',
      parent: 'head',
      box: [435, 195, 130, 55],
      pivot: onHead(495, 225),
      svg: moved(BOWED, `<path d="M445 226 C461 223.5 479 224.5 495 229 L493.5 232.8 C478 229 462 228 445 229.5Z M549 222.5 C533 221.5 518 224 506 229.5 L507.5 233 C520 228.5 533 226.3 549 226.5Z" fill="#35211f" stroke="#35211f" stroke-width="1.8" stroke-linejoin="round"/>`),
    },
    { name: 'bangs', parent: 'head', box: [385, 115, 235, 175], pivot: onHead(480, 170), svg: moved(BOWED, `<g filter="url(#shade)">${standing('bangs')}</g>`) },
    { name: 'hat', parent: 'head', box: [235, 0, 470, 290], pivot: onHead(440, 180), svg: moved(`${BOWED} translate(-2 11)`, standing('hat')) },
    {
      name: 'hatTip',
      parent: 'hat',
      box: [260, 20, 170, 190],
      pivot: onHead(366, 103),
      svg: moved(`${BOWED} translate(-2 11) rotate(8 368 92)`, pieces.hatTip),
    },
    { name: 'flap', box: [440, 320, 175, 140], pivot: [510, 370], svg: pieces.flap },
  ],
}
