import { hem, light, outline, stitch } from './mage'
import { DARK, INK, ROSE, crystal, defs, mageGirlArt, moved, pieces } from './mage-girl'
import { nib, patch, shaded, type RigArt } from './rig'

// The girl mage after a won fight, in the same units as the standing one, so that the two can be swapped in place.
// She has just landed from a hop: staff up, one toe still behind her, and a hand on her hat to keep it on.
// Skeleton: waist (470,560), neck (487,318), staff shoulder (356,392) with its elbow at (244,380) and the
// fist at (170,262), the other elbow at (697,431) with the hand on the brim at (706,236), feet at (410,1040) and (640,1010).

/** A part of the standing drawing. */
const standing = (name: string) => mageGirlArt.parts.find((part) => part.name === name)!.svg

/** Swings the torso towards the raised hand, and tilts her head a bit further. */
const LEAN = 'rotate(4 470 560)'
const HEAD = `${LEAN} rotate(7 470 318)`
const NECK: [number, number] = [487, 318]
/** The staff as she holds it here, and how to get there from the standing drawing. */
const HOLD = 'translate(121.8 720.5) rotate(6)'
const FROM_STANDING = 'translate(121.8 720.5) rotate(-12.07) translate(-577 -945)'
/** Turns the boot around her knee, so that only the toe touches the grass. */
const KICK = 'translate(546 808) rotate(-30) scale(-1 1) translate(-540 -808)'

const victoryDefs = [
  defs,
  light('capeV', [-50, 480, 340, 500], [[0, '#6a80cc'], [0.45, '#4a5db0'], [1, '#33438c']]),
  light('liningV', [60, 0, 660, 0], [[0, '#7c3a70'], [0.5, '#532651'], [1, '#6b3164']]),
  light('hairV', [60, 420, 460, 320], [[0, '#ee8648'], [0.5, '#cc582f'], [1, '#963726']]),
  light('skirtV', [270, 0, 650, 0], [[0, '#8f3d76'], [0.55, '#a54c84'], [1, '#c069a0']]),
  light('sleeveV', [0, 346, 0, 444], [[0, '#fdf2e4'], [0.55, '#f0e2dc'], [1, '#cdb7c4']]),
  light('leatherV', [668, 0, 732, 0], [[0, '#9c5a38'], [0.6, '#c98652'], [1, '#b06f45']]),
  light('gauntletV', [180, 0, 270, 0], [[0, '#9c5a38'], [0.6, '#c98652'], [1, '#b06f45']]),
].join('')

/** A closed hand. The thumb lies on top. */
const FIST = `
  ${shaded(outline('-8,-30 -22,-28 -28,-21 -24,-15 -31,-10 -31,-3 -26,1 -31,6 -30,13 -24,17 -27,22 -23,29 -10,33 8,32 17,27 16,18 21,12 20,3 22,-3 20,-12 20,-22 10,-30!'), 'url(#skin)', INK.skin, patch('M-34 10 C-10 18 10 12 26 4 L26 40 L-34 40Z', '#e0946f', 0.45), 4)}
  ${nib([-26, -14], [-4, -10], [19, -13], 2.2, INK.skin)}${nib([-28, 2], [-4, 5], [20, 2], 2.2, INK.skin)}${nib([-26, 17], [-6, 20], [16, 17], 2.2, INK.skin)}
  ${shaded(outline('30,-22 16,-36 -2,-41 -15,-38 -17,-31 -8,-27 4,-25 12,-14 24,-8!'), 'url(#skin)', INK.skin, '', 4)}`

export const mageGirlVictoryArt: RigArt = {
  textureScale: 0.55,
  origin: [445, 1040],
  defs: victoryDefs,
  parts: [
    {
      // The inside of the cape, behind her legs.
      name: 'capeFar',
      box: [40, 370, 660, 480],
      pivot: [440, 400],
      svg: shaded(outline('330,390! 270,500 200,600 130,680 56,732! 112,740 144,772 154,824! 212,798 272,806 322,846! 384,802 440,798 500,826! 560,794 612,772 674,748! 646,660 630,560 600,400!'), 'url(#liningV)', INK.plum,
        `${patch('M330 390 H620 L640 690 L560 800 L420 740 L220 620Z', '#371537', 0.5)}${patch('M250 560 C200 660 140 710 90 736 L154 824 C220 780 280 690 310 600Z', '#9a4a88', 0.45)}${patch('M600 480 C620 600 630 680 660 752 L700 740 L650 480Z', '#9a4a88', 0.5)}
         ${nib([250, 590], [180, 690], [96, 734], 7, '#371537', 0.55)}${nib([300, 660], [250, 750], [170, 806], 7, '#371537', 0.55)}${nib([410, 700], [390, 770], [334, 830], 6, '#371537', 0.55)}${nib([540, 720], [540, 770], [510, 814], 6, '#371537', 0.5)}`),
    },
    {
      // The outside of the cape, flying up behind her.
      name: 'cape',
      box: [-90, 380, 460, 340],
      pivot: [330, 420],
      svg: shaded(outline('335,390! 262,462 190,512 110,532 30,512 -62,448! -46,520 -62,586 -30,668! 14,640 60,654 92,704! 142,656 212,630 282,562 352,474!'), 'url(#capeV)', INK.night,
        `${patch('M335 390 L352 480 C276 590 190 634 92 704 L62 644 C160 606 240 530 300 446Z', '#222f6e', 0.45)}${nib([280, 460], [150, 560], [0, 520], 8, '#a9bbf6', 0.55)}${nib([240, 556], [150, 610], [84, 630], 6, '#222f6e', 0.55)}${nib([80, 560], [30, 580], [0, 626], 6, '#222f6e', 0.5)}
         ${hem('M-62 448 C-46 510 -66 590 -30 668 C10 632 70 650 92 704 C150 644 220 632 290 552 L360 464', 9)}${stitch(-14, 590, 1.05, 15)}${stitch(130, 628, 0.75, -10)}`),
    },
    {
      // Long waves that fly up behind her.
      name: 'hair',
      box: [40, 190, 590, 430],
      pivot: [450, 290],
      svg: `
        ${moved(HEAD, shaded(outline('470,200! 480,340 510,366 546,362 574,342! 592,306 592,256 580,200!'), '#8a3324', INK.hair, patch('M470 200 H566 V370 H470Z', '#6d2420', 0.6)))}
        ${shaded(outline('462,220! 398,238 358,286 334,344 290,392 226,408 146,392 76,336! 86,410 144,456 214,464! 166,490 108,488 58,454! 76,524 150,560 240,540! 216,568 184,580 148,574! 208,614 300,582 354,512 404,444 446,372 476,300!'), 'url(#hairV)', INK.hair,
          `${patch('M462 220 L476 330 L400 446 L340 530 L250 600 L180 596 C260 560 300 500 340 440 C390 370 420 300 462 220Z', '#6d2420', 0.4)}
           ${nib([372, 300], [320, 410], [120, 400], 9, '#ffbf82', 0.6)}${nib([330, 420], [240, 500], [100, 486], 8, '#ffbf82', 0.5)}${nib([370, 440], [310, 540], [210, 584], 6, '#f7ab6a', 0.5)}
           ${nib([380, 340], [320, 440], [214, 464], 5, INK.hair, 0.5)}${nib([370, 410], [320, 500], [240, 540], 5, INK.hair, 0.5)}`)}`,
    },
    {
      // Holds the staff up like a torch.
      name: 'staffArm',
      box: [50, -220, 380, 980],
      pivot: [356, 392],
      svg: `
        <circle cx="206" cy="-77" r="100" fill="url(#halo)"/>
        ${moved(HOLD, pieces.staff + pieces.moon)}
        ${shaded(outline('200,258! 238,310 270,360! 248,382 220,392! 188,342 166,298!'), 'url(#gauntletV)', INK.leather,
          `${patch('M160 296 L182 282 C202 318 218 350 240 390 L214 400Z', '#5c2f20', 0.45)}${nib([210, 280], [234, 316], [256, 354], 3, '#f4c79a', 0.8)}`)}
        ${moved('translate(170 262) rotate(14)', FIST)}
        ${shaded(outline('384,352! 340,344 292,346 256,352! 262,378 244,394 222,396! 230,424 262,444 302,446 344,440 392,430!'), 'url(#sleeveV)', INK.cream,
          `${patch('M330 336 H400 V446 H330 C346 410 346 372 330 336Z', '#8d6c8c', 0.4)}${nib([264, 398], [286, 392], [300, 402], 4, '#a98699', 0.6)}${nib([262, 418], [284, 412], [304, 422], 3.5, '#a98699', 0.55)}${nib([282, 362], [312, 366], [334, 380], 4, '#c2a4b2', 0.6)}`)}
        ${shaded(outline('262,340! 280,350 282,370! 260,392 230,410 214,412! 204,400 206,388! 236,372!'), '#8a4b32', INK.leather, '', 4)}`,
    },
    { name: 'swirl', parent: 'staffArm', box: [20, -230, 370, 470], pivot: [192, 56], svg: moved(FROM_STANDING, standing('swirl')) },
    { name: 'orb', parent: 'staffArm', box: [130, -180, 150, 170], pivot: [207, -93], svg: moved(HOLD, crystal(ROSE, INK.crystal)) },
    {
      name: 'legR',
      box: [470, 610, 260, 460],
      pivot: [530, 650],
      svg: `
        ${moved(KICK, pieces.boot)}
        ${shaded(outline('488,622! 492,690 498,746 498,790! 506,826 530,848 554,848! 574,834 584,806 588,770 588,720 588,622!'), 'url(#legsR)', INK.leg,
          `${patch('M480 620 h116 v60 q-50 36 -110 6Z', '#251732', 0.5)}${patch('M482 640 C508 710 512 790 552 856 L510 850 L484 760Z', '#251732', 0.42)}${nib([570, 706], [576, 760], [572, 800], 4.5, '#a07fa6', 0.65)}${nib([526, 806], [544, 820], [566, 818], 4, '#251732', 0.5)}`)}
        ${moved(KICK, pieces.bootCuff)}`,
    },
    {
      // Stands on this one.
      name: 'legL',
      box: [330, 610, 170, 460],
      pivot: [420, 650],
      svg: moved('rotate(-3 420 650)', standing('legL')),
    },
    {
      // The near half of her coat, which the wind lifts.
      name: 'skirt',
      box: [240, 520, 270, 230],
      pivot: [440, 560],
      svg: shaded(outline('426,532! 384,580 328,622 260,648! 276,672 296,674 312,694 336,694 354,714 384,714 404,728 438,726! 462,672 484,612 496,545!'), 'url(#skirtV)', INK.plum,
        `${patch('M410 525 h100 v46 q-60 32 -140 24Z', DARK, 0.42)}${patch('M424 532 L260 648 L306 690 C340 660 390 620 430 566Z', DARK, 0.26)}${nib([432, 596], [390, 650], [350, 700], 6, '#6a2756', 0.6)}${nib([462, 596], [446, 650], [412, 706], 4, '#dd92bd', 0.55)}
         ${hem('M260 648 L276 672 L296 674 L312 694 L336 694 L354 714 L384 714 L404 728 L438 726 L462 672 L484 612 L496 545', 8)}${stitch(394, 678, 0.85, 12)}`),
    },
    {
      name: 'body',
      box: [370, 350, 310, 390],
      pivot: [470, 560],
      svg: `
        ${shaded(outline('446,550! 452,630 456,690! 490,706 534,694! 540,630 534,550!'), 'url(#blouse)', INK.cream, `${patch('M430 540 h120 v64 q-60 30 -110 0Z', '#a98699', 0.6)}${nib([482, 600], [476, 650], [480, 694], 5, '#c2a4b2', 0.7)}${nib([510, 600], [514, 650], [512, 694], 4, '#c2a4b2', 0.6)}`)}
        ${shaded(outline('498,545! 508,620 524,720! 548,716 564,700 588,700 606,680 630,676 652,650! 624,612 584,568 542,530!'), 'url(#skirtV)', INK.plum,
          `${patch('M490 525 h64 v52 q-34 20 -60 14Z', DARK, 0.42)}${nib([560, 586], [586, 632], [584, 690], 5, '#6a2756', 0.6)}
           ${hem('M498 545 L508 620 L524 720 L548 716 L564 700 L588 700 L606 680 L630 676 L652 650', 8)}${stitch(556, 674, 0.75, -14)}`)}
        ${moved(LEAN, pieces.bodice)}${moved('translate(4 2) rotate(-14 536 545)', pieces.book)}`,
    },
    {
      name: 'collar',
      box: [275, 240, 330, 250],
      pivot: [480, 380],
      svg: moved(LEAN, standing('collar')),
    },
    { name: 'head', box: [240, 60, 500, 350], pivot: NECK, svg: moved(HEAD, standing('head')) },
    { name: 'mouth', parent: 'head', box: [460, 245, 100, 80], pivot: [514, 288], svg: moved(HEAD, standing('mouthSmile')) },
    { name: 'mouthSmile', parent: 'head', hidden: true, box: [460, 245, 100, 80], pivot: [514, 288], svg: moved(HEAD, standing('mouthSmile')) }, // stays while she winks
    {
      name: 'eyes',
      parent: 'head',
      box: [440, 190, 150, 90],
      pivot: [518, 246],
      svg: moved(HEAD, standing('eyes')),
    },
    {
      name: 'eyesWink',
      parent: 'head',
      hidden: true,
      box: [440, 190, 150, 90],
      pivot: [518, 246],
      svg: moved(HEAD, standing('eyesWink')),
    },
    {
      name: 'eyesHurt',
      parent: 'head',
      hidden: true,
      box: [440, 190, 150, 90],
      pivot: [518, 246],
      svg: moved(HEAD, standing('eyesHurt')),
    },
    {
      name: 'brows',
      parent: 'head',
      box: [450, 160, 170, 90],
      pivot: [518, 214],
      svg: moved(HEAD, standing('brows')),
    },
    { name: 'lock', parent: 'head', box: [300, 220, 200, 350], pivot: [436, 285], svg: moved(HEAD, moved('rotate(6 420 270)', standing('lock'))) },
    { name: 'bangs', parent: 'head', box: [370, 100, 270, 280], pivot: [505, 180], svg: moved(HEAD, standing('bangs')) },
    { name: 'hat', parent: 'head', box: [240, -10, 510, 270], pivot: [482, 170], svg: moved(HEAD, standing('hat')) },
    { name: 'hatTip', parent: 'hat', box: [220, -40, 300, 260], pivot: [430, 64], svg: moved(`${HEAD} rotate(12 376 72)`, standing('hatTip')) },
    {
      // Keeps her hat on.
      name: 'armFront',
      box: [540, 170, 230, 360],
      pivot: [577, 407],
      svg: `
        ${moved('translate(704 240) rotate(8) scale(-1 1)', FIST)}
        ${shaded(outline('688,268! 706,262 726,270! 731,318 731,380 723,436! 698,450 667,438! 668,380 677,318!'), 'url(#leatherV)', INK.leather,
          `${patch('M680 262 L702 262 C694 320 692 390 698 456 L660 446Z', '#5c2f20', 0.42)}${nib([718, 278], [722, 334], [718, 398], 3, '#f4c79a', 0.8)}${nib([688, 284], [706, 278], [728, 286], 2.6, INK.leather, 0.8)}`)}
        ${shaded(outline('552,374! 592,366 634,374 672,392! 676,418 696,432 724,426! 726,458 704,478 666,484 616,476 570,456 548,430!'), 'url(#sleeve)', INK.cream,
          `${patch('M540 370 h60 C606 410 590 450 580 470 L540 440Z', '#8d6c8c', 0.45)}${patch('M560 436 C600 468 650 474 730 448 L720 500 L600 500Z', '#b092a6', 0.5)}${nib([656, 432], [668, 446], [688, 452], 4, '#a98699', 0.6)}${nib([634, 406], [650, 410], [664, 424], 4, '#a98699', 0.55)}`)}
        ${shaded(outline('659,412! 688,426 726,414! 734,424 734,436! 698,450 663,436! 655,426!'), '#8a4b32', INK.leather, '', 4)}`,
    },
    {
      // Near half of the shoulder cape and the bow. It hides the shoulder joint.
      name: 'flap',
      box: [430, 310, 200, 180],
      pivot: [520, 370],
      svg: moved(LEAN, standing('flap')),
    },
  ],
}
