import { INK, defs, hem, light, mageArt, outline, pieces, stitch } from './mage'
import { nib, patch, shaded, type RigArt } from './rig'

// The mage after a won fight, in the same units as the standing one, so that the two can be swapped in place.
// He floats, so his feet hang down and the staff touches nothing. The battlefield lifts him from the ground.
// Skeleton: neck (470,318), staff shoulder (556,405) with its elbow at (630,520) and the fist at (742,572),
// raised shoulder (335,410) with its elbow at (222,365) and the hand on the brim at (425,205), knees (365,830) and (545,830).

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
/** The hat turns around the back of his head, so that the brim moves the same way as the hand that holds it. */
const NAPE: Point = [320, 284]
/** Tips the hat over his forehead. */
const TIPPED = `rotate(3 ${NAPE}) rotate(6 ${NECK}) translate(-2 11)`

/** The raised arm: from the elbow to the wrist, and the hand that holds the brim. */
const ELBOW: Point = [232, 354]
const FOREARM = -41
const HAND = `translate(364 248) rotate(-35) scale(.92)`

/** Holds the staff upright. */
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
].join('')

const DARK = '#241a4a'
const LASH = '#2a1920'
const GLOVE = '#8a5b46'

/** A leather cuff around the forearm, from the elbow at (0,0) to the wrist at (100,0). */
const BRACER = `
          ${shaded(outline('-2,-29! 44,-29 80,-24 100,-21! 102,2 100,23! 66,28 30,32 0,32!'), 'url(#leather)', INK.leather,
            `${patch('M-4 8 C40 14 80 10 104 8 L104 40 L-4 42Z', '#45291f', 0.55)}${nib([32, -24], [58, -22], [88, -17], 3, '#d7a27c', 0.7)}${nib([78, -24], [73, 0], [79, 27], 2.6, INK.leather, 0.9)}`)}
          ${shaded(outline('-12,-40! 6,-46 22,-36! 10,-10 10,18 22,42! 4,46 -12,38! -20,0!'), '#96664f', INK.leather,
            `${patch('M-20 12 L22 12 L24 50 L-20 50Z', '#45291f', 0.5)}${nib([14, -36], [2, -4], [12, 36], 3, '#dba782', 0.75)}`)}`

/** Two fingers on the brim and the thumb under it. The wrist is at (0,0) and the fingers point to the right. */
const PINCH = `
  ${shaded(outline('38,-30! 58,-37 74,-33 82,-24 78,-16 60,-16 40,-12!'), 'url(#skin)', INK.skin, patch('M36 -24 L86 -24 L86 -8 L36 -8Z', '#d98f6c', 0.5), 4)}
  ${shaded(outline('14,12! 32,18 48,20 64,20 74,25 72,33 61,36 42,37 24,32 6,24!'), 'url(#skin)', INK.skin, patch('M4 28 C30 36 60 34 90 28 L90 44 L4 44Z', '#d98f6c', 0.5), 4)}
  ${shaded(outline('42,-26! 62,-28 84,-21 101,-9 104,1 95,5 82,-3 64,-9 42,-6!'), 'url(#skin)', INK.skin, patch('M40 -14 C64 -16 86 -8 100 4 L90 10 L40 0Z', '#e2a27c', 0.45), 4)}
  ${shaded(outline('40,-12! 60,-13 80,-6 94,6 95,15 86,18 74,10 58,6 38,10!'), 'url(#skin)', INK.skin, patch('M36 2 C60 0 78 8 92 20 L36 20Z', '#e2a27c', 0.45), 4)}
  ${shaded(outline('-14,-20! 8,-27 32,-33 50,-31! 54,-14 52,4 46,14! 34,22 12,26 -14,22!'), GLOVE, INK.leather,
    `${patch('M-16 6 C10 12 30 10 56 0 L56 30 L-16 32Z', '#45291f', 0.5)}${nib([2, -20], [22, -26], [42, -26], 3.5, '#cf9d80', 0.6)}${nib([46, -28], [38, -10], [40, 12], 2.4, '#45291f', 0.6)}`)}`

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
        outline('320,400! 262,560 170,700 70,800 -30,868! 44,880 96,914 128,976! 190,930 256,924 322,980! 380,926 450,914 524,962! 566,900 612,852 664,826! 638,760 650,680 626,540 574,400!'),
        'url(#liningV)', INK.cloth,
        `${patch('M320 400 H600 C630 540 650 700 640 860 C520 850 360 800 240 700 C280 620 310 510 320 400Z', '#33254f', 0.55)}
         ${patch('M280 600 C230 720 130 820 60 876 L128 976 C210 880 290 760 330 640Z', '#8a5a94', 0.4)}
         ${patch('M600 520 C612 640 610 760 656 822 L680 820 L650 520Z', '#7a5596', 0.55)}
         ${nib([270, 660], [190, 780], [70, 862], 8, '#2f2148', 0.6)}${nib([310, 740], [260, 850], [180, 920], 7, '#2f2148', 0.55)}${nib([440, 800], [430, 870], [380, 918], 7, '#2f2148', 0.6)}${nib([540, 780], [552, 860], [526, 940], 6, '#2f2148', 0.6)}`,
      ),
    },
    {
      // His knee is a little bent, with the lower leg behind him.
      name: 'legR',
      box: [390, 610, 230, 440],
      pivot: [530, 650],
      svg: `
        ${moved('rotate(24 536 826)', pieces.boot)}
        ${shaded(outline('466,620! 480,700 492,760 494,806 496,834! 526,846 560,840 580,824! 588,770 590,700 588,620!'), 'url(#trousersV)', INK.dark,
          `${patch('M460 620 h135 v60 q-40 40 -70 34 L470 700Z', '#29262f', 0.6)}${patch('M470 690 C496 740 500 790 512 846 L480 846Z', '#2d2a33', 0.6)}
           ${nib([574, 796], [548, 814], [518, 812], 5, '#29262f', 0.65)}${nib([500, 780], [516, 792], [534, 790], 4, '#29262f', 0.5)}${nib([572, 700], [570, 740], [570, 780], 4, '#8b8584', 0.5)}`)}
        ${moved('rotate(10 536 840)', pieces.bootCuff)}`,
    },
    {
      name: 'legL',
      box: [290, 610, 200, 490],
      pivot: [400, 650],
      svg: `
        ${shaded(outline('318,840! 322,900 324,936 317,962 318,986 330,998! 344,1016 358,1044 376,1070 396,1082 411,1077 414,1060 405,1032 392,1002 381,972 382,940 388,900 398,840!'), 'url(#boot)', INK.leather,
          `${patch('M312 840 L342 850 C340 900 342 940 334 984 L312 1000 L306 900Z', '#45291f', 0.45)}${patch('M312 976 C340 984 352 1010 366 1034 C380 1056 396 1068 418 1062 L418 1092 L370 1092 L312 1010Z', '#3f251d', 0.65)}${patch('M312 840 h92 v36 q-46 30 -90 4Z', '#3a211b', 0.6)}
           ${nib([326, 954], [350, 966], [380, 956], 4, '#45291f', 0.8)}${nib([344, 978], [364, 982], [384, 972], 3.5, '#45291f', 0.6)}${nib([384, 900], [372, 926], [370, 956], 4.5, '#c39074', 0.55)}${nib([378, 1000], [390, 1028], [402, 1048], 4, '#cf9d80', 0.65)}`)}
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
      // The outside of the cape.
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
        ${moved('translate(630 520) rotate(25)', BRACER)}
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
    {
      // Comes out from under his shoulder cape.
      name: 'armUp',
      box: [180, 325, 200, 130],
      pivot: [335, 410],
      svg: shaded(outline('334,360! 304,337 262,334 228,340! 200,346 190,372 206,390! 236,408 276,420 330,424!'), 'url(#sleeve)', INK.grey,
        `${patch('M190 380 C230 384 280 396 350 400 L350 450 L230 430Z', '#454c70', 0.55)}${patch('M286 320 h70 v130 h-60 C300 410 298 370 286 320Z', '#373d62', 0.5)}
         ${nib([222, 392], [236, 376], [236, 358], 4, '#434a6e', 0.7)}${nib([252, 402], [262, 388], [260, 372], 4, '#434a6e', 0.6)}${nib([236, 350], [258, 344], [282, 346], 4, '#b4bcd6', 0.6)}`),
    },
    { name: 'collar', box: [270, 255, 300, 215], pivot: [470, 380], svg: pieces.collar },
    {
      // Hair in the wind, behind his ear.
      name: 'hair',
      box: [270, 190, 190, 160],
      pivot: [420, 240],
      svg: shaded(
        outline('424,222! 396,226 366,226 330,240! 356,244 372,248! 352,258 332,276 324,296! 350,282 378,276! 372,292 370,306 376,318! 390,298 410,290 432,292!'),
        '#4a2f2c', INK.hair,
        `${patch('M430 214 C410 240 380 250 350 262 L320 290 L370 320 L436 296Z', '#2c1b1c', 0.5)}${nib([406, 256], [374, 260], [344, 282], 3.4, '#7a5145', 0.6)}`, 4),
    },
    {
      // The underside of the brim. Turns along with the hat.
      name: 'brim',
      box: [240, 90, 470, 250],
      pivot: NAPE,
      svg: moved(`rotate(3 ${NAPE}) rotate(6 ${NECK})`, shaded(outline('250,262! 330,232 430,182 545,142 610,127 655,129 680,142 676,166 646,204 606,228 566,244 500,264 412,272 330,278 276,274!'), 'url(#under)', INK.cloth,
        `${patch('M400 278 L420 206 L560 138 L664 128 C644 158 600 188 560 206 L520 266Z', '#30214f', 0.7)}${nib([668, 160], [636, 204], [582, 234], 5, '#c98be0', 0.4)}${nib([268, 266], [320, 276], [390, 268], 3.5, '#7d72bd', 0.5)}`)),
    },
    {
      // The hair in the neck and the face.
      name: 'head',
      box: [360, 160, 210, 170],
      pivot: NECK,
      svg: `
        ${shaded(outline('412,200! 396,224 372,234! 384,238 392,240! 384,250 378,260! 392,256 402,248! 404,264 410,284 424,306! 436,302 446,280 450,220!'), '#5b3a30', INK.hair,
          `${patch('M405 250 L450 250 L440 310 L415 310Z', '#33201f', 0.6)}${nib([414, 262], [416, 280], [424, 296], 3.5, '#8a5a46', 0.6)}`)}
        ${shaded(outline('428,190! 428,240 432,263 444,280 466,298 484,308 494,310 505,305 524,287 537,268 543,246 552,190!'), 'url(#skin)', INK.skin,
          `${patch('M428 256 C446 282 474 300 494 303 C510 296 526 282 540 262 L545 290 L494 320 L430 290Z', '#e2a27c', 0.55)}
           ${patch('M420 180 H560 V221 C530 225 500 227 470 231 C450 234 436 238 420 244Z', '#a8586a', 0.3)}`, 4)}
        <path d="${outline('438,226 420,219 407,223 401,236 405,250 416,261 432,266 440,262!')}" fill="#eebd98"/>
        ${patch('M411 234 C420 228 428 238 428 254 C420 254 416 246 411 234Z', '#c97f60', 0.7)}
        <path d="M424 221 C414 217 404 222 401 236 C402 250 414 263 434 268" fill="none" stroke="${INK.skin}" stroke-width="4" stroke-linecap="round"/>
        ${nib([511, 256], [514, 262], [508, 265], 2, '#b8715a', 0.9)}`,
    },
    {
      name: 'mouth',
      parent: 'head',
      box: [450, 265, 70, 45],
      pivot: [492, 284],
      svg: `${nib([478, 281], [493, 283], [508, 280], 2.2, '#8a4638')}${nib([486, 290], [494, 291.5], [501, 289], 1.5, '#d08f70', 0.7)}`,
    },
    {
      name: 'eyes',
      parent: 'head',
      box: [435, 205, 130, 70],
      pivot: [495, 238],
      svg: `
        ${shaded(outline('449,237! 461,231 475,230.5 489,237! 486,243.5 477,247 465,247 455,243.5!'), '#fbfaf8', 'none',
          `<ellipse cx="475.5" cy="237" rx="9.2" ry="11" fill="url(#iris)" stroke="#1d3a50" stroke-width="2"/><ellipse cx="476" cy="237" rx="3.8" ry="5" fill="#0f1b2a"/>${patch('M446 222 H494 V239 C480 234 464 233.5 446 239Z', '#33415c', 0.4)}<circle cx="480" cy="234.5" r="2.5" fill="#fff"/>`)}
        ${shaded(outline('512,237! 522,231 534,229.5 545,232! 543,241 536,246 525,247 517,243.5!'), '#fbfaf8', 'none',
          `<ellipse cx="529" cy="237" rx="7.8" ry="11" fill="url(#iris)" stroke="#1d3a50" stroke-width="2"/><ellipse cx="529.5" cy="237" rx="3.2" ry="5" fill="#0f1b2a"/>${patch('M506 222 H552 V232.5 C536 231.5 522 234 510 239.5Z', '#33415c', 0.4)}<circle cx="532.5" cy="234.5" r="2.2" fill="#fff"/>`)}
        <path d="M443 237 C454 226.5 475 225.5 493 238 C479 232 463 231.5 449 237.5Z M509 238.5 C519 228 534 225 550 229 L549.5 232.5 C536 229.5 523 232 514 238.5Z" fill="${LASH}" stroke="${LASH}" stroke-width="1.6" stroke-linejoin="round"/>
        ${nib([458, 247], [470, 250.5], [483, 246.5], 1.4, LASH, 0.75)}${nib([519, 247], [528, 250], [539, 246], 1.4, LASH, 0.75)}`,
    },
    { name: 'eyesHurt', parent: 'head', hidden: true, box: [435, 205, 130, 70], pivot: [495, 238], svg: standing('eyesHurt') },
    {
      name: 'brows',
      parent: 'head',
      box: [435, 195, 130, 55],
      pivot: [495, 222],
      svg: `<path d="M446 218.5 C462 214.5 480 217 495 224 L493.5 228 C478 222 463 219.5 446 219.5Z M548 215 C533 214 518 218.5 506.5 225 L508 229 C520 223.5 533 219.5 548 218.5Z" fill="#432a26" stroke="#432a26" stroke-width="2" stroke-linejoin="round"/>`,
    },
    { name: 'bangs', parent: 'head', box: [385, 115, 235, 175], pivot: [480, 170], svg: standing('bangs') },
    { name: 'hat', box: [235, 0, 470, 290], pivot: NAPE, svg: moved(TIPPED, standing('hat')) },
    {
      name: 'hatTip',
      parent: 'hat',
      box: [260, 20, 200, 190],
      pivot: turned(turned([366, 103], 6, NECK), 3, NAPE),
      svg: moved(`${TIPPED} rotate(8 368 92)`, pieces.hatTip),
    },
    {
      name: 'forearm',
      box: [170, 150, 310, 270],
      pivot: ELBOW,
      svg: `
        ${moved(HAND, PINCH)}
        ${moved(`translate(${ELBOW}) rotate(${FOREARM}) scale(1.62 .98)`, BRACER)}`,
    },
    { name: 'flap', box: [440, 320, 175, 140], pivot: [510, 370], svg: pieces.flap },
  ],
}
