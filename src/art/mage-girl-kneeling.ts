import { light, outline, pieces as his } from './mage'
import { INK, LASH, RED_SHADE, ROSE, cloth, crystal, defs, mageGirlArt, moved, pieces, skirt } from './mage-girl'
import { nib, patch, radial, shaded, type RigArt } from './rig'

// The defeated girl mage, in the same units as the standing one, so that the two can be swapped in place.
// Same skeleton as the kneeling mage: near knee on the ground, far knee up, staff planted at (772,1040).

/** Leans the standing torso forward around the waist and lets the shoulders sink. */
const LEAN = 'matrix(.99 .14 -.36 .9 193.1 200.2)'
/** Bows the standing head. */
const BOW = 'translate(534 566) rotate(23) scale(.96) translate(-470 -318)'
/** Sets the staff upright with its tip on the ground. */
const PLANT = 'translate(772 1036) rotate(4)'
const GRIP = 'translate(772 1036) rotate(-14) translate(-593 -898)'
const GREY = ['#a99bab', '#d3c8d2', '#bdb0be', '#8f8094', '#c4b9c6', '#9b8c9f', '#75667c', '#a99bab', '#83748a', '#ddd4dc']

/** A part of the standing drawing. */
const part = (name: string) => mageGirlArt.parts.find((p) => p.name === name)!.svg

/** Her skirt lies over the near thigh and the raised knee. */
const HEM: [number, number][] = [[328, 884], [354, 906], [384, 918], [414, 930], [444, 932], [470, 912], [498, 900], [528, 896], [560, 896], [592, 888], [620, 868], [630, 822]]

const CLOSED = `<path d="${outline('444,238! 456,248 471,250 488,243! 474,255 457,254!')}${outline('511,244! 523,250 536,248 550,238! 541,254 524,255!')}" fill="${LASH}" stroke="${LASH}" stroke-width="2" stroke-linejoin="round"/>${nib([448, 244], [444, 248], [439, 249], 1.8, LASH)}${nib([547, 244], [551, 247], [556, 247], 1.8, LASH)}`
const kneelDefs = [
  defs,
  light('capeK', [80, 1040, 340, 640], [[0, '#7d2038'], [0.5, '#651830'], [1, '#4a1024']]),
  light('liningK', [220, 0, 640, 0], [[0, '#d9c3b0'], [0.5, '#e9d8c2'], [1, '#f5e8d2']]),
  light('hairK', [250, 900, 520, 480], [[0, '#d8683a'], [0.5, '#bd4c2c'], [1, '#8e3324']]),
  light('thigh', [350, 0, 495, 0], [[0, '#4a2b40'], [0.6, '#734860'], [1, '#5f394f']]),
  light('knee', [0, 890, 0, 770], [[0, '#4a2b40'], [0.6, '#734860'], [1, '#865870']]),
  light('shin', [0, 1050, 0, 955], [[0, '#99583a'], [0.6, '#b8744a'], [1, '#cc8856']]),
  light('armF', [650, 760, 770, 640], [[0, '#b52d3e'], [1, '#e8706a']]),
  radial('glow', [[0, '#fff0c9', 0.95], [0.4, '#ffc3d9', 0.5], [1, '#ffb0d0', 0]]),
].join('')

export const mageGirlKneelingArt: RigArt = {
  textureScale: 0.55,
  origin: [445, 1040],
  defs: kneelDefs,
  parts: [
    {
      name: 'cape',
      box: [30, 590, 630, 485],
      pivot: [480, 640],
      svg: `
        ${cloth('380,620! 330,760 270,880 215,960 160,1010 130,1040! 180,1056 236,1046 292,1062 356,1050 424,1062 500,1046 560,1056 610,1036! 606,960 614,880 624,780 612,650!', 'url(#liningK)',
          `${patch('M380 620 H620 L612 860 L590 900 L300 880Z', '#7a5148', 0.5)}${patch('M470 860 L600 850 L596 990 C560 1010 520 1010 490 1000Z', '#7a5148', 0.45, true)}
           ${nib([330, 850], [290, 940], [226, 1030], 6, '#8d6455', 0.55)}${nib([588, 880], [574, 960], [584, 1036], 6, '#8d6455', 0.5)}`)}
        ${cloth('352,618! 326,700 288,780 240,850 186,916 128,966 84,996 52,1014 48,1036! 72,1030 92,1036 104,1052! 126,1036 160,1038 186,1058! 206,1010 246,944 292,860 336,770 392,660!', 'url(#capeK)',
          `${patch('M392 640 L336 770 L206 1010 L180 1064 L140 1050 C190 960 280 850 330 700Z', '#2d0613', 0.4)}
           ${nib([318, 740], [240, 870], [110, 998], 8, '#c25a70', 0.5)}${nib([200, 930], [140, 990], [120, 1034], 6, '#2d0613', 0.5)}`)}`,
    },
    {
      // Falls over her back and curls up on the cape.
      name: 'hair',
      box: [170, 470, 390, 470],
      pivot: [480, 540],
      svg: shaded(outline('520,490! 460,500 420,540 390,600 350,650 312,700 290,760 262,806 224,828 192,816! 204,846 236,860 274,848! 262,886 228,906 196,900! 226,928 280,920 318,876! 326,896 318,914! 348,890 360,850 364,800 392,740 430,690 480,620 530,560!'), 'url(#hairK)', INK.hair,
        `${patch('M540 490 L520 600 L440 700 L380 800 L350 910 L310 920 C330 850 336 780 370 700 C410 620 450 560 540 490Z', '#6d2420', 0.45)}
         ${nib([420, 570], [350, 660], [310, 750], 7, '#f7ab6a', 0.6)}${nib([300, 770], [280, 830], [220, 846], 6, '#f7ab6a', 0.55)}${nib([336, 780], [312, 880], [240, 912], 5, '#f39a58', 0.5)}${nib([380, 660], [330, 740], [310, 810], 4.5, INK.hair, 0.5)}`),
    },
    {
      // Far leg: knee up, foot flat on the ground.
      name: 'legR',
      box: [455, 750, 290, 305],
      pivot: [490, 835],
      svg: `
        ${moved('translate(76 8)', pieces.boot)}
        ${shaded(outline('460,796! 520,782 575,774 618,774 646,786 660,806 658,830 650,844! 626,850 600,840 580,850 552,870 514,888 465,896!'), 'url(#knee)', INK.leg,
          `${patch('M460 860 C520 860 560 840 600 820 L640 840 L600 860 L520 910 L450 910Z', '#2c1424', 0.5)}${nib([586, 838], [608, 820], [636, 820], 4.5, '#2c1424', 0.6)}${nib([600, 784], [632, 784], [648, 804], 4, '#b98a9f', 0.65)}`)}
        ${moved('translate(76 8)', pieces.bootCuff)}`,
    },
    {
      // Near leg: knee and shin on the ground, toes tucked under.
      name: 'legL',
      box: [215, 780, 300, 285],
      pivot: [400, 830],
      svg: `
        ${shaded(outline('412,968! 366,970 328,986 304,994 288,980 270,962 254,960 246,976 242,1004 232,1024 234,1042 252,1052 276,1051 298,1038 330,1044 372,1050 412,1050!'), 'url(#shin)', INK.leather,
          `${patch('M412 1014 C360 1022 320 1018 290 1022 C270 1030 250 1040 226 1040 L230 1060 L412 1060Z', '#5c2f20', 0.45)}${patch('M264 954 C252 984 262 1012 246 1036 L226 1050 L230 964Z', '#5c2f20', 0.55)}${nib([330, 996], [356, 984], [386, 980], 4.5, '#f0b888', 0.6)}`)}
        ${shaded(outline('286,984! 300,996 306,1012 300,1030 296,1042! 280,1048 268,1046! 276,1020 278,1000 272,986!'), '#7d4430', INK.leather, '', 4)}
        ${shaded(outline('392,800! 368,850 362,900 376,944 396,980 408,1016 424,1038 450,1050 478,1046 494,1028 496,1000 486,960 478,910 474,860 478,800!'), 'url(#thigh)', INK.leg,
          `${patch('M345 790 h145 v130 q-60 30 -140 -14Z', '#2c1424', 0.5)}${patch('M346 860 C376 910 390 970 424 1010 C444 1034 470 1036 500 1016 L496 1060 L404 1060 L354 940Z', '#2c1424', 0.5)}${nib([412, 986], [440, 978], [466, 988], 4.5, '#2c1424', 0.6)}${nib([464, 930], [474, 965], [484, 1000], 4.5, '#b98a9f', 0.6)}`)}
        ${shaded(outline('402,962! 420,982 428,1004 428,1052! 404,1054 380,1052! 378,1010 382,974!'), 'url(#leather)', INK.leather, `${patch('M374 1016 L432 1016 L432 1060 L374 1060Z', '#5c2f20', 0.45)}${nib([387, 980], [384, 1010], [387, 1044], 2.8, '#f4c79a', 0.85)}`)}`,
    },
    {
      name: 'body',
      box: [310, 520, 340, 430],
      pivot: [464, 800],
      svg: `
        ${skirt([396, 750], [536, 764], HEM)}
        ${moved(LEAN, pieces.bodice)}`,
    },
    {
      // Hangs from the staff: the elbow is low and the hand grips above it.
      name: 'staffArm',
      box: [570, 110, 370, 960],
      pivot: [612, 650],
      svg: `
        ${moved(PLANT, pieces.staff + pieces.moon)}
        ${moved(GRIP, his.thumb)}
        ${shaded(outline('658,714! 700,676 750,624! 766,638 778,654! 740,702 698,752! 674,738!'), 'url(#armF)', INK.wine, patch('M664 740 C710 710 746 676 776 642 L790 660 L700 770Z', RED_SHADE, 0.45))}
        ${shaded(outline('580,632! 612,618 642,632 670,664 698,696 708,722 698,750 674,766 646,754 612,724 588,686!'), 'url(#jacket)', INK.wine,
          `${patch('M584 680 C620 710 650 736 700 738 L690 775 L640 770Z', RED_SHADE, 0.5)}${nib([652, 740], [664, 720], [684, 708], 4, INK.wine, 0.5)}${nib([634, 726], [650, 708], [670, 698], 4, INK.wine, 0.45)}`)}
        ${moved(GRIP, pieces.fist)}
        ${shaded(outline('718,642! 730,624 744,610! 766,628 786,650! 776,668 762,682! 742,660!'), 'url(#wool)', INK.wool, patch('M730 668 C750 666 770 650 782 636 L796 660 L760 690Z', '#a98699', 0.4), 4)}`,
    },
    // The crystal after its light has gone out.
    { name: 'orb', parent: 'staffArm', box: [780, 130, 110, 170], pivot: [829, 218], svg: moved(PLANT, crystal(GREY, '#54465c')) },
    { name: 'orbGlow', parent: 'staffArm', box: [711, 100, 236, 238], pivot: [829, 218], svg: `<circle cx="829" cy="218" r="112" fill="url(#glow)"/>${moved(PLANT, crystal(ROSE, INK.crystal))}` },
    {
      // Rests on the raised knee.
      name: 'armBack',
      box: [310, 560, 340, 290],
      pivot: [385, 640],
      svg: `
        ${shaded(outline('566,770! 590,768 610,780 624,798 628,818 620,827 610,818 606,832 596,836 588,822 582,832 572,828 566,812 556,804!'), 'url(#skin)', INK.skin,
          `${patch('M548 800 C580 804 590 824 632 814 L636 843 L560 843Z', '#e0946f', 0.45)}${nib([584, 780], [602, 792], [610, 818], 2.2, INK.skin)}${nib([574, 790], [588, 802], [588, 822], 2.2, INK.skin)}`, 4)}
        ${shaded(outline('410,722! 470,724 530,744 576,770! 572,790 560,808! 510,802 440,790 396,776!'), 'url(#jacket)', INK.wine, patch('M390 762 C450 774 520 784 580 786 L566 815 L390 795Z', RED_SHADE, 0.5))}
        ${shaded(outline('366,600! 340,640 326,690 336,736 360,766 390,780! 412,768 424,742 424,718! 436,690 446,650 440,610!'), 'url(#jacket)', INK.wine,
          `${patch('M356 610 C336 680 344 740 390 784 L340 770 L316 690Z', RED_SHADE, 0.5)}${nib([356, 736], [376, 730], [398, 738], 4, INK.wine, 0.5)}${nib([390, 690], [384, 712], [390, 728], 3.5, INK.wine, 0.5)}`)}
        ${shaded(outline('534,738! 560,750 586,768! 584,792 570,818! 546,812 524,806! 534,774!'), 'url(#wool)', INK.wool, patch('M520 788 C546 792 566 792 588 786 L574 824 L520 812Z', '#a98699', 0.4), 4)}`,
    },
    {
      name: 'collar',
      box: [300, 470, 400, 230],
      pivot: [536, 640],
      svg: `${moved(LEAN, part('collar'))}${moved(LEAN, part('flap'))}`,
    },
    {
      name: 'head',
      box: [300, 230, 500, 560],
      pivot: [534, 580],
      svg: `
        ${moved(BOW, `
          ${part('head')}
          ${nib([484, 286], [496, 280], [509, 285], 2.4, '#9a4038')}${nib([489, 293], [496, 294.5], [503, 292], 1.5, '#d98f70', 0.7)}
          <path d="M447 215 C457 209 470 205 482 200 L483 203 C472 209 460 213 447 215Z M518 200 C530 203 541 207 551 213 C540 211 529 207 518 203Z" fill="#8a3424" stroke="#8a3424" stroke-width="2" stroke-linejoin="round"/>
          ${moved('rotate(-27 420 270)', part('lock'))}
          ${part('bangs')}${part('hat')}`)}`,
    },
    {
      // It slid from her shoulder and fell over in the grass.
      name: 'satchel',
      box: [800, 900, 280, 165],
      pivot: [900, 1040],
      svg: `
        <ellipse cx="905" cy="1040" rx="88" ry="12" fill="#2f5a2a" opacity=".4"/>
        ${[[INK.brown, 16], ['#b67a40', 8]].map(([color, width]) => `<path d="M930 1034 C980 1010 1046 1014 1056 1030 C1062 1046 1000 1048 900 1044" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`).join('')}
        ${moved('translate(890 992) rotate(82) translate(-594 -618)', pieces.satchel)}`,
    },
    { name: 'eyes', parent: 'head', box: [490, 460, 160, 90], pivot: [580, 500], svg: moved(BOW, CLOSED) },
    { name: 'eyesHurt', parent: 'head', hidden: true, box: [490, 460, 160, 90], pivot: [580, 500], svg: moved(BOW, CLOSED) },
    {
      name: 'hatTip',
      parent: 'head',
      box: [310, 205, 290, 260],
      pivot: [541, 303],
      svg: moved(BOW, part('hatTip')),
    },
  ],
}
