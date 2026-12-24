import { INK, defs, hem, light, mageArt, outline, pieces, stitch } from './mage'
import { nib, patch, shaded, type RigArt } from './rig'

// The mage after a won fight, in the same units as the standing one, so that the two can be swapped in place.
// Skeleton: waist (470,560), neck (436,320), staff shoulder (316,397) with its elbow at (206,394) and
// the fist at (85,363), pointing shoulder (540,381) with its fingertip at (936,342), feet (200,1040) and (690,1020).

type Point = [number, number]
const turned = ([x, y]: Point, degrees: number, [cx, cy]: Point): Point => {
  const a = (degrees * Math.PI) / 180
  const [dx, dy] = [x - cx, y - cy]
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)]
}
const moved = (transform: string, svg: string) => `<g transform="${transform}">${svg}</g>`
/** A part of the standing mage. */
const standing = (name: string) => mageArt.parts.find((part) => part.name === name)!.svg

/** Leans the standing torso back around the waist. */
const BACK = -8
const LEAN = `rotate(${BACK} 470 560)`
/** Lifts his chin a little more than the torso leans. */
const CHIN_UP = `${LEAN} rotate(-4 470 318)`
const NECK = turned([470, 318], BACK, [470, 560])
const onHead = (x: number, y: number) => turned(turned([x, y], -4, [470, 318]), BACK, [470, 560])
/** Puts the staff in his fist, with the crystal out to the left. */
const GRIP: Point = [85, 363]
const HOLD = `translate(${GRIP}) rotate(-32) translate(-724 -508)`
const onStaff = (x: number, y: number): Point => {
  const [dx, dy] = turned([x - 724, y - 508], -32, [0, 0])
  return [GRIP[0] + dx, GRIP[1] + dy]
}

const victoryDefs = [
  defs,
  light('capeV', [-90, 520, 340, 460], [[0, '#8a72c0'], [0.5, '#6a57ab'], [1, '#4c4186']]),
  light('liningV', [-60, 0, 620, 0], [[0, '#7a5596'], [0.45, '#5a4379'], [1, '#4c3a72']]),
  light('skirtV', [210, 0, 640, 0], [[0, '#5a55a0'], [0.4, '#4f4d96'], [0.7, '#6560ac'], [1, '#7a6cba']]),
  light('bootV', [170, 940, 270, 990], [[0, '#6f4738'], [0.55, '#8d5d49'], [1, '#7a4d3c']]),
].join('')

const DARK = '#241a4a'
const LASH = '#2f1c22'

/** His fist around an upright staff at (0,0), seen from the side of the palm. */
const FIST = `
  ${shaded(outline('2,-30! 24,-26 42,-8 60,20! 52,42 36,54! 16,46 2,36!'), '#8a5b46', INK.leather, patch('M0 12 C20 16 40 20 62 18 L50 60 L0 50Z', '#45291f', 0.4), 4)}
  ${shaded(outline('-8,-30 -22,-28 -28,-21 -24,-15 -31,-10 -31,-3 -26,1 -31,6 -30,13 -24,17 -27,22 -23,29 -10,33 8,32 17,27 16,18 21,12 20,3 22,-3 20,-12 20,-22 10,-30!'), 'url(#skin)', INK.skin,
    patch('M-34 10 C-10 18 10 12 26 4 L26 40 L-34 40Z', '#d98f6c', 0.5), 4)}
  ${nib([-26, -14], [-4, -10], [19, -13], 2.2, INK.skin)}${nib([-28, 2], [-4, 5], [20, 2], 2.2, INK.skin)}${nib([-26, 17], [-6, 20], [16, 17], 2.2, INK.skin)}
  ${shaded(outline('30,-22 16,-36 -2,-41 -15,-38 -17,-31 -8,-27 4,-25 12,-14 24,-8!'), 'url(#skin)', INK.skin, '', 4)}`

export const mageVictoryArt: RigArt = {
  textureScale: 0.55,
  origin: [445, 1040],
  defs: victoryDefs,
  parts: [
    {
      // The inside of the cape, behind his legs.
      name: 'capeFar',
      box: [-90, 360, 780, 590],
      pivot: [440, 400],
      svg: shaded(
        outline('320,380! 240,500 150,600 70,680 -10,730 -66,790! 20,796 70,846 100,908! 160,870 230,880 290,932! 350,880 430,860 505,884! 562,836 610,790 664,742! 640,690 646,620 622,540 600,400!'),
        'url(#liningV)', INK.cloth,
        `${patch('M320 380 H620 L632 700 L560 840 L420 760 L200 640Z', '#33254f', 0.6)}
         ${patch('M260 560 C200 680 120 760 60 800 L100 908 C180 840 260 720 310 600Z', '#8a5a94', 0.4)}
         ${patch('M400 700 C380 800 330 860 290 932 L350 880 C400 820 430 760 440 700Z', '#33254f', 0.5)}
         ${nib([240, 600], [160, 720], [40, 786], 8, '#2f2148', 0.6)}${nib([290, 680], [230, 800], [160, 866], 7, '#2f2148', 0.55)}${nib([420, 720], [410, 800], [360, 868], 7, '#2f2148', 0.6)}${nib([520, 740], [530, 800], [506, 870], 6, '#2f2148', 0.6)}${patch('M612 480 C622 560 612 640 664 742 L690 740 L650 480Z', '#7a5596', 0.6)}`,
      ),
    },
    {
      // The outside of the cape, flying up in the wind.
      name: 'cape',
      box: [-125, 370, 500, 350],
      pivot: [330, 420],
      svg: shaded(
        outline('335,385! 250,440 170,478 90,492 0,476 -100,420! -84,490 -104,550 -72,640! -10,612 40,634 70,700! 130,650 200,630 270,570 350,480!'),
        'url(#capeV)', INK.cloth,
        `${patch('M335 385 L350 490 C270 590 180 640 70 700 L40 640 C150 600 230 520 300 440Z', '#3c3478', 0.45)}
         ${patch('M-100 420 C-50 470 0 500 60 510 C20 540 -20 580 -40 625 L-80 640 L-110 550Z', '#3c3478', 0.3)}
         ${nib([280, 450], [140, 540], [-20, 520], 8, '#a392d8', 0.55)}${nib([250, 540], [150, 600], [70, 620], 6, '#3c3478', 0.6)}${nib([60, 540], [10, 570], [-20, 610], 6, '#3c3478', 0.55)}
         ${hem('M-100 420 C-84 480 -112 560 -72 640 C-30 600 50 620 70 700 C130 640 220 640 280 560 L360 470', 10)}
         ${stitch(-42, 560, 1.15, 15)}${stitch(110, 610, 0.8, -10)}`,
      ),
    },
    {
      // The front leg, bent in a lunge.
      name: 'legR',
      box: [460, 590, 310, 455],
      pivot: [530, 640],
      svg: `
        ${moved('translate(622 1008) scale(1.12 1.05) translate(-525 -1000)', pieces.boot)}
        ${shaded(outline('476,600! 590,600! 636,672 676,736 690,770 682,804 666,834! 636,848 604,842 586,826! 582,800 560,776 520,740 482,700!'), 'url(#pantsR)', INK.dark,
          `${patch('M470 600 h130 v60 q-30 50 -60 40 L476 700Z', '#29262f', 0.6)}${patch('M482 690 C540 730 580 760 600 790 C620 810 660 800 692 780 L670 850 L580 850Z', '#2d2a33', 0.6)}
           ${nib([680, 780], [656, 796], [620, 800], 5, '#29262f', 0.7)}${nib([590, 770], [610, 776], [630, 768], 4.5, '#29262f', 0.55)}${nib([624, 676], [656, 722], [672, 762], 4.5, '#8b8584', 0.6)}`)}
        ${moved('translate(622 1008) scale(1.12 1.05) translate(-525 -1000)', pieces.bootCuff)}`,
    },
    {
      // The back leg, stretched out.
      name: 'legL',
      box: [130, 590, 380, 480],
      pivot: [410, 640],
      svg: `
        ${shaded(outline('250,836! 240,880 222,920 200,955 184,978 180,1002 162,1022 148,1036 152,1050! 180,1058 212,1056 234,1044 242,1018 248,996 258,976 264,950 288,912 318,880 334,852!'), 'url(#bootV)', INK.leather,
          `${patch('M240 830 L270 850 C262 900 236 940 210 970 C196 1000 186 1020 180 1062 L140 1060 L180 960Z', '#45291f', 0.45)}${patch('M240 830 h100 l-10 50 q-50 20 -96 -10Z', '#3a211b', 0.6)}
           ${patch('M144 1034 C170 1050 210 1052 242 1034 L240 1064 L144 1064Z', '#3f251d', 0.65)}
           ${nib([184, 984], [214, 972], [252, 988], 4, '#45291f', 0.8)}${nib([178, 1024], [204, 1000], [236, 1022], 3.5, '#45291f', 0.6)}${nib([284, 910], [262, 938], [248, 966], 4.5, '#c39074', 0.55)}`)}
        ${shaded(outline('350,600! 340,670 300,735 264,785 248,808 240,826! 262,850 300,866 334,862! 344,832 384,776 440,712 486,640 484,600!'), 'url(#pantsL)', INK.dark,
          `${patch('M345 600 h145 l-10 60 q-50 50 -80 46 Q360 700 326 706Z', '#29262f', 0.6)}${patch('M340 670 C320 740 290 780 276 812 C290 836 320 844 350 830 L330 880 L230 840Z', '#2d2a33', 0.55)}
           ${nib([336, 826], [306, 836], [276, 820], 5, '#29262f', 0.7)}${nib([262, 794], [276, 812], [300, 816], 4, '#29262f', 0.6)}${nib([436, 706], [396, 750], [360, 796], 4.5, '#8b8584', 0.5)}`)}
        ${shaded(outline('238,816! 232,836 224,858! 262,884 306,896 336,890! 342,872 348,850! 300,852 266,838!'), 'url(#leather)', INK.leather,
          `${patch('M236 812 L262 834 C252 850 250 866 254 884 L218 860Z', '#45291f', 0.45)}${nib([228, 856], [270, 884], [330, 886], 2.8, '#dca982', 0.85)}`)}
        <g fill="url(#gold)" stroke="${INK.gold}" stroke-width="2.5"><circle cx="268" cy="858" r="5.5"/><circle cx="262" cy="873" r="5"/></g>`,
    },
    {
      // The near half of his coat, which the wind lifts.
      name: 'skirt',
      box: [195, 530, 310, 210],
      pivot: [430, 560],
      svg: shaded(outline('386,540! 340,600 280,646 212,676! 262,694 316,722 366,728! 420,700 462,640 490,550!'), 'url(#skirtV)', INK.cloth,
        `${patch('M380 540 h115 v44 q-60 34 -140 24Z', DARK, 0.45)}${patch('M390 540 L212 676 L262 694 C310 660 370 620 410 580Z', DARK, 0.3)}
         ${nib([410, 610], [370, 650], [330, 696], 6, '#37327a', 0.65)}${nib([446, 606], [430, 650], [390, 694], 4, '#a79fe0', 0.55)}
         ${hem('M212 676 C262 690 316 726 366 728 C420 700 462 640 492 550', 8)}${stitch(356, 692, 0.85, 12)}`),
    },
    {
      name: 'body',
      box: [310, 350, 340, 380],
      pivot: [470, 560],
      svg: `
        ${shaded(outline('474,560! 462,620 446,664! 476,700! 516,668 528,560!'), 'url(#inner)', INK.grey,
          `${patch('M450 556 h84 v40 q-36 24 -84 4Z', '#2d3358', 0.6)}${hem('M446 664 L476 700 L516 668', 7)}`)}
        ${shaded(outline('520,550! 530,620 550,706! 592,696 634,672! 616,610 566,536!'), 'url(#skirtV)', INK.cloth,
          `${patch('M515 530 h70 v44 q-30 26 -64 20Z', DARK, 0.5)}${nib([574, 596], [592, 636], [592, 676], 5, '#37327a', 0.6)}
           ${hem('M518 550 L530 620 L550 706 L592 696 L634 672', 8)}${stitch(584, 660, 0.7, -10)}`)}
        ${moved(LEAN, pieces.chest + pieces.strap + pieces.belt + pieces.pouch + pieces.scroll)}`,
    },
    {
      name: 'staffArm',
      box: [-140, -170, 520, 990],
      pivot: [316, 397],
      svg: `
        <circle cx="${onStaff(828, 190)[0]}" cy="${onStaff(828, 190)[1]}" r="92" fill="url(#halo)"/>
        ${moved(HOLD, pieces.staff)}
        ${moved(`translate(206 394) rotate(103) translate(-291 -516)`, `
          ${shaded(outline('270,588! 267,615 262,638 266,652! 288,656 304,648! 314,640 320,624! 316,606 304,588!'), '#8a5b46', INK.leather)}
          ${pieces.gauntlet}`)}
        ${moved('translate(206 394) rotate(75) translate(-293 -516)', pieces.sleeve)}
        ${moved('translate(206 394) rotate(89) translate(-293 -516)', pieces.elbow)}
        ${moved(`translate(${GRIP}) rotate(-13.5)`, FIST)}`,
    },
    {
      // Ribbons of magic around the staff.
      name: 'swirl',
      parent: 'staffArm',
      box: [-220, -200, 480, 540],
      pivot: onStaff(785, 310),
      svg: moved(HOLD, standing('swirl')),
    },
    {
      name: 'orb',
      parent: 'staffArm',
      box: [-130, -140, 260, 300],
      pivot: onStaff(830, 182),
      svg: moved(HOLD, pieces.crystal),
    },
    {
      // Neck, hood and the near half of the shoulder cape, lifted by the raised arm.
      name: 'collar',
      box: [205, 235, 390, 240],
      pivot: [440, 390],
      svg: moved(LEAN, `${pieces.collar}
        ${shaded(
          outline('361,287! 352,312 326,326 290,336 246,340! 252,384 276,418 296,436! 340,436 390,446 437,456! 452,420 466,388 482,362! 456,330 416,304!'),
          'url(#mantle)', INK.cloth,
          `${patch('M340 310 L246 340 L296 440 L437 462 C390 430 352 390 340 310Z', '#38357a', 0.42)}
           ${patch('M300 334 C360 330 420 348 476 370 L470 382 C420 360 366 352 292 364Z', '#302a68', 0.7)}
           ${nib([372, 306], [420, 322], [462, 354], 6, '#a596e0', 0.5)}${nib([400, 384], [430, 376], [464, 376], 5, '#38327a', 0.65)}${nib([372, 420], [420, 396], [464, 380], 5, '#38327a', 0.6)}${nib([330, 380], [390, 370], [440, 368], 4, '#a091d8', 0.4)}
           ${hem('M246 340 C250 380 270 414 296 436 C340 434 390 446 437 456 L466 388 L486 356', 9)}${hem('M361 287 C400 302 450 325 484 362', 5)}
           ${stitch(346, 392, 0.95, 8)}${stitch(412, 416, 0.7, -8)}${stitch(306, 380, 0.5)}`,
        )}`),
    },
    {
      // Hair in the wind, behind his ear.
      name: 'hair',
      box: [270, 200, 190, 170],
      pivot: onHead(420, 240),
      svg: moved(CHIN_UP, shaded(
        outline('424,214! 396,216 366,212 330,222! 356,230 372,236! 350,246 326,264 316,284! 344,270 376,266! 368,282 364,300 370,314! 384,292 408,286 432,290!'),
        '#5b3a30', INK.hair,
        `${patch('M430 214 C410 240 380 250 350 262 L320 290 L370 320 L436 296Z', '#33201f', 0.5)}${nib([414, 226], [384, 222], [348, 222], 3.4, '#8a5a46', 0.7)}${nib([406, 250], [370, 252], [336, 274], 3.4, '#8a5a46', 0.6)}`, 4)),
    },
    { name: 'head', box: [195, 60, 480, 290], pivot: NECK, svg: moved(CHIN_UP, standing('head')) },
    {
      name: 'mouth',
      parent: 'head',
      box: [420, 255, 80, 50],
      pivot: onHead(492, 282),
      svg: moved(CHIN_UP, `<path d="M476 281.5 C488 283.5 501 281 514 270.5 C509 280.5 500 286.5 490 286.5 C484 286.5 479 284.5 476 281.5Z" fill="#8a4638"/>${nib([512, 265], [518, 267], [518, 273], 1.7, '#b8715a', 0.95)}${nib([487, 291], [495, 292.5], [502, 289], 1.6, '#d08f70', 0.7)}`),
    },
    {
      name: 'eyes',
      parent: 'head',
      box: [375, 195, 155, 75],
      pivot: onHead(495, 238),
      svg: moved(CHIN_UP, `
        ${shaded(outline('448,235! 462,232 476,234 490,241! 485,246 477,248.5 465,248 455,243!'), '#fffdf8', 'none',
          `<ellipse cx="472" cy="238" rx="9" ry="12" fill="url(#iris)" stroke="#1d3a50" stroke-width="2"/><ellipse cx="472.5" cy="238" rx="3.8" ry="5.2" fill="#152436"/>${patch('M446 220 H494 V241 C480 237 464 235 446 240Z', '#46586e', 0.35)}<circle cx="476" cy="235" r="2.8" fill="#fff"/>`)}
        ${shaded(outline('511,240! 522,234 534,232 546,233! 543,241 536,247 525,248 516,245!'), '#fffdf8', 'none',
          `<ellipse cx="530" cy="238" rx="7.6" ry="12" fill="url(#iris)" stroke="#1d3a50" stroke-width="2"/><ellipse cx="530.5" cy="238" rx="3.2" ry="5.2" fill="#152436"/>${patch('M506 220 H552 V233 C536 234 522 236 509 242Z', '#46586e', 0.35)}<circle cx="533" cy="235" r="2.5" fill="#fff"/>`)}
        <path d="M442 235 C453 226 475 226 490 239 C478 234 463 233 449 237Z M508 241 C518 229 534 224 551 230 L549 234 C536 231 523 234 514 241Z" fill="${LASH}" stroke="${LASH}" stroke-width="1.8" stroke-linejoin="round"/>
        ${nib([460, 249], [471, 252.5], [482, 247], 1.4, INK.skin, 0.8)}${nib([520, 249], [528, 251.5], [538, 247], 1.4, INK.skin, 0.8)}`),
    },
    {
      name: 'eyesHurt',
      parent: 'head',
      hidden: true,
      box: [375, 195, 155, 75],
      pivot: onHead(495, 238),
      svg: moved(CHIN_UP, standing('eyesHurt')),
    },
    {
      name: 'brows',
      parent: 'head',
      box: [375, 180, 160, 75],
      pivot: onHead(495, 220),
      svg: moved(CHIN_UP, `<path d="M444 212 C461 209 481 217 497 232 L493 236 C478 225 462 217 444 216Z M549 204 C532 205 516 215 505 230 L509 234 C519 223 533 212 549 208Z" fill="#432a26" stroke="#432a26" stroke-width="2.4" stroke-linejoin="round"/>`),
    },
    { name: 'bangs', parent: 'head', box: [340, 85, 240, 215], pivot: onHead(480, 170), svg: moved(CHIN_UP, standing('bangs')) },
    { name: 'hat', parent: 'head', box: [170, -30, 470, 350], pivot: onHead(440, 170), svg: moved(CHIN_UP, standing('hat')) },
    {
      name: 'hatTip',
      parent: 'hat',
      box: [170, 0, 220, 220],
      pivot: onHead(368, 92),
      svg: moved(`${CHIN_UP} rotate(16 368 92)`, pieces.hatTip),
    },
    {
      // Points at whoever just lost.
      name: 'armFront',
      box: [510, 310, 440, 140],
      pivot: [540, 381],
      svg: moved('translate(540 381) rotate(-5)', `
        ${shaded(outline('258,-21! 284,-29 312,-29 344,-27 372,-24 393,-19 400,-12 393,-5 370,-4 346,-3 328,0! 336,6 335,14 328,18! 332,25 328,33 318,35! 314,42 302,44 286,40 270,32 258,22!'), 'url(#skin)', INK.skin,
          `${patch('M254 12 C290 20 320 10 340 4 L340 50 L254 50Z', '#d98f6c', 0.5)}${patch('M326 -8 C350 -9 380 -8 398 -12 L396 0 L326 2Z', '#d98f6c', 0.35)}`, 4)}
        ${nib([300, 14], [316, 19], [331, 18], 2.2, INK.skin)}${nib([296, 28], [308, 34], [321, 34], 2.2, INK.skin)}${nib([352, -25], [355, -20], [354, -15], 1.6, INK.skin, 0.6)}
        ${shaded(outline('270,-9 290,-14 308,-9 326,-6 334,0 329,7 312,8 294,7 276,9!'), 'url(#skin)', INK.skin, '', 3.5)}
        ${shaded(outline('244,-23! 268,-28 294,-31! 292,-16 280,-8 284,8 290,20 284,38! 264,32 244,25!'), '#8a5b46', INK.leather, patch('M240 6 L296 12 L290 44 L240 36Z', '#45291f', 0.5))}
        ${shaded(outline('-20,-44! 30,-44 80,-40 124,-34 152,-26! 158,0 152,32 138,38! 100,44 50,46 -16,48!'), 'url(#sleeve)', INK.grey,
          `${patch('M-24 -50 H36 C44 -10 30 20 44 52 L-24 56Z', '#373d62', 0.5)}${patch('M-20 14 C40 24 100 20 160 10 L150 50 L-20 56Z', '#454c70', 0.55)}
           ${nib([110, -34], [122, -10], [112, 14], 4, '#434a6e', 0.7)}${nib([88, 34], [100, 14], [96, -6], 4, '#434a6e', 0.6)}${nib([56, -36], [84, -34], [112, -28], 3.4, '#b4bcd6', 0.7)}`)}
        ${shaded(outline('146,-28! 190,-32 232,-26 262,-22! 266,2 262,24! 230,29 186,33 146,34!'), 'url(#leather)', INK.leather,
          `${patch('M146 8 C190 14 230 10 268 8 L266 40 L146 42Z', '#45291f', 0.55)}${nib([176, -26], [210, -25], [248, -18], 3, '#d7a27c', 0.7)}${nib([236, -26], [231, 0], [237, 28], 2.6, INK.leather, 0.9)}`)}
        ${shaded(outline('138,-40! 156,-46 172,-36! 160,-10 160,18 172,42! 154,46 138,38! 130,0!'), '#96664f', INK.leather,
          `${patch('M130 12 L172 12 L174 50 L130 50Z', '#45291f', 0.5)}${nib([164, -36], [152, -4], [162, 36], 3, '#dba782', 0.75)}`)}`),
    },
    {
      // Far half of the shoulder cape. It hides the shoulder joint of the pointing arm.
      name: 'flap',
      box: [410, 300, 200, 165],
      pivot: [510, 370],
      svg: moved(LEAN, pieces.flap),
    },
  ],
}
