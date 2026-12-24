import { light, outline } from './mage'
import { INK, RED_SHADE, ROSE, cloth, crystal, defs, hemline, mageGirlArt, moved, pieces, skirt } from './mage-girl'
import { nib, patch, shaded, type RigArt } from './rig'

// The girl mage after a won fight, in the same units as the standing one, so that the two can be swapped in place.
// She has just landed from a hop: staff up, one toe still behind her, and a hand on her straw hat to keep it on.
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
  light('capeV', [-50, 480, 340, 500], [[0, '#8a2742'], [0.45, '#651830'], [1, '#4a1024']]),
  light('liningV', [60, 0, 660, 0], [[0, '#e0cbb6'], [0.5, '#e9d8c2'], [1, '#f5e8d2']]),
  light('hairV', [60, 420, 460, 320], [[0, '#ee8648'], [0.5, '#cc582f'], [1, '#963726']]),
  light('jacketV', [668, 0, 732, 0], [[0, '#b52d3e'], [0.6, '#d64a4c'], [1, '#e8706a']]),
  light('sleeveV', [0, 346, 0, 444], [[0, '#dc5853'], [0.55, '#c43946'], [1, '#97213a']]),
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
      svg: cloth('330,390! 270,500 200,600 130,680 56,732! 130,770 230,806 330,826 430,828 530,808 610,780 678,748! 650,660 630,560 600,400!', 'url(#liningV)',
        `${patch('M330 390 H620 L640 690 L560 800 L420 740 L220 620Z', '#7a5148', 0.42)}${nib([250, 590], [180, 690], [96, 734], 7, '#8d6455', 0.5)}${nib([300, 660], [250, 750], [190, 794], 7, '#8d6455', 0.5)}${nib([410, 700], [400, 770], [380, 826], 6, '#8d6455', 0.45)}${nib([540, 720], [550, 770], [546, 806], 6, '#8d6455', 0.45)}`),
    },
    {
      // The outside of the cape, flying up behind her.
      name: 'cape',
      box: [-90, 380, 460, 340],
      pivot: [330, 420],
      svg: cloth('335,390! 262,462 190,512 110,532 30,512 -62,448! -46,520 -62,586 -30,668! 14,640 60,654 92,704! 142,656 212,630 282,562 352,474!', 'url(#capeV)',
        `${patch('M335 390 L352 480 C276 590 190 634 92 704 L62 644 C160 606 240 530 300 446Z', '#2d0613', 0.45)}${nib([280, 460], [150, 560], [0, 520], 8, '#c25a70', 0.55)}${nib([240, 556], [150, 610], [84, 630], 6, '#2d0613', 0.5)}${nib([80, 560], [30, 580], [0, 626], 6, '#2d0613', 0.45)}`),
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
        ${shaded(outline('200,258! 238,310 270,356! 254,388 222,398! 188,342 166,298!'), 'url(#jacket)', INK.wine, patch('M160 296 L182 282 C202 318 218 350 240 390 L214 400Z', RED_SHADE, 0.5))}
        ${moved('translate(170 262) rotate(14)', FIST)}
        ${shaded(outline('384,352! 340,344 292,342 262,346 236,360 214,386! 226,420 258,442 302,446 344,440 392,430!'), 'url(#sleeveV)', INK.wine,
          `${patch('M330 336 H400 V446 H330C346 410 346 372 330 336Z', RED_SHADE, 0.4)}${nib([254, 394], [276, 386], [292, 396], 4, INK.wine, 0.5)}${nib([256, 418], [278, 410], [300, 420], 3.5, INK.wine, 0.45)}`)}
        ${shaded(outline('160,298! 180,288 202,264! 216,278 226,296! 208,318 180,334! 168,318!'), 'url(#wool)', INK.wool, patch('M156 296 L172 290 L194 334 L176 340Z', '#a98699', 0.45), 4)}`,
    },
    { name: 'swirl', parent: 'staffArm', box: [20, -230, 370, 470], pivot: [192, 56], svg: moved(FROM_STANDING, standing('swirl')) },
    { name: 'orb', parent: 'staffArm', box: [130, -180, 150, 170], pivot: [207, -93], svg: moved(HOLD, crystal(ROSE, INK.crystal)) },
    {
      name: 'legR',
      box: [470, 610, 260, 460],
      pivot: [530, 650],
      svg: `
        ${moved(KICK, pieces.boot)}
        ${shaded(outline('494,650! 494,700 498,746 498,790! 506,826 530,848 554,848! 574,834 584,806 588,770 588,720 582,650!'), 'url(#legsR)', INK.leg,
          `${patch('M480 620 h116 v60 q-50 36 -110 6Z', '#2c1424', 0.5)}${patch('M482 640 C508 710 512 790 552 856 L510 850 L484 760Z', '#2c1424', 0.42)}${nib([570, 706], [576, 760], [572, 800], 4.5, '#b98a9f', 0.65)}${nib([526, 806], [544, 820], [566, 818], 4, '#2c1424', 0.5)}`)}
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
      name: 'skirt',
      box: [245, 510, 420, 250],
      pivot: [479, 545],
      svg: skirt([418, 540], [544, 536], hemline([272, 672], [642, 696])),
    },
    {
      name: 'body',
      box: [310, 320, 350, 310],
      pivot: [470, 560],
      svg: `
        ${moved(LEAN, pieces.bodice + pieces.strap)}`,
    },
    { name: 'satchel', box: [510, 490, 190, 210], pivot: [572, 560], svg: moved(`${LEAN} rotate(-12 584 560)`, pieces.satchel) },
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
        ${shaded(outline('690,276! 706,272 726,278! 731,318 731,380 723,436! 698,450 667,438! 668,380 677,318!'), 'url(#jacketV)', INK.wine, patch('M680 262 L702 262 C694 320 692 390 698 456 L660 446Z', RED_SHADE, 0.45))}
        ${shaded(outline('552,374! 592,366 634,374 666,388! 690,398 712,396 733,400! 740,440 716,474 666,484 616,476 570,456 548,430!'), 'url(#jacket)', INK.wine,
          `${patch('M560 436 C600 468 650 474 740 440 L730 500 L600 500Z', RED_SHADE, 0.45)}${nib([656, 432], [668, 446], [688, 452], 4, INK.wine, 0.5)}${nib([634, 406], [650, 410], [664, 424], 4, INK.wine, 0.45)}`)}
        ${shaded(outline('678,274! 704,266 730,274! 734,296 736,318! 706,326 672,318! 676,296!'), 'url(#wool)', INK.wool, patch('M668 268 L694 268 L692 330 L664 324Z', '#a98699', 0.45), 4)}`,
    },
    {
      // Near half of the collar and the bow. It hides the shoulder joint.
      name: 'flap',
      box: [430, 310, 240, 180],
      pivot: [520, 370],
      svg: moved(LEAN, standing('flap')),
    },
  ],
}
