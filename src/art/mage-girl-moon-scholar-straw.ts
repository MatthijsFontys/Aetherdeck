import { light, outline } from './mage'
import { mageGirlArt } from './mage-girl'
import { moonScholarArt } from './mage-girl-moon-scholar'
import { drawn, headUnder, line, painted } from './mage-girl-outfits'
import { STRAW, straw } from './mage-girl-summer-witch'
import { nib, patch, shaded, type Part, type RigArt } from './rig'

// Outfit D. The moon scholar with the leggings and tall boots of the usual outfit, a straw hat with a red band,
// and a deep wine-red cape that hangs from under her collar.

const ownDefs = [
  STRAW,
  // The leggings are a little warmer than usual, to go with the red.
  light('legs', [370, 0, 460, 0], [[0, '#4a2b40'], [0.6, '#734860'], [1, '#5f394f']]),
  light('legsR', [490, 0, 586, 0], [[0, '#4a2b40'], [0.6, '#794d66'], [1, '#683f57']]),
  light('capeOut', [40, 780, 340, 400], [[0, '#7d2038'], [0.5, '#651830'], [1, '#4a1024']]),
  light('capeFlap', [640, 500, 750, 800], [[0, '#651830'], [1, '#842540']]),
  light('capeIn', [120, 0, 660, 0], [[0, '#d9c3b0'], [0.5, '#e9d8c2'], [1, '#f5e8d2']]),
  '<clipPath id="belowSkirt"><path d="M300 662 H660 V1070 H300Z"/></clipPath>',
].join('')

/** Her usual legs, cut off where the skirt hides them, so they do not stick out beside it. */
const leg = (name: string) => `<g clip-path="url(#belowSkirt)">${painted(drawn(name), { '#2c1d38': '#33182a', '#251732': '#2c1424', '#a07fa6': '#b98a9f' })}</g>`

const WINE = '#360a19'
/** Cloth with a thin golden edge. */
const cloth = (points: string, fill: string, folds: string) => {
  const shape = outline(points)
  return shaded(shape, fill, WINE, folds + line(shape, '#8a5312', 23) + line(shape, '#f3bd5c', 16))
}

const capeFar = {
  name: 'capeFar',
  box: [80, 370, 700, 470] as Part['box'],
  pivot: [440, 400] as Part['pivot'],
  svg: `
    ${cloth('330,396! 262,490 196,570 134,650 96,716! 170,766 270,794 360,806 450,806 540,798 610,784 664,764! 646,680 624,580 592,396!', 'url(#capeIn)',
      `${patch('M330 396 H592 L640 700 Q480 760 250 700Z', '#7a5148', 0.42)}${patch('M330 396 L96 716 L230 780 C290 700 340 600 390 480Z', '#7a5148', 0.35)}${nib([262, 600], [230, 690], [214, 776], 6, '#8d6455', 0.5)}${nib([470, 660], [464, 740], [468, 802], 6, '#8d6455', 0.4)}${nib([610, 600], [624, 690], [628, 776], 5, '#8d6455', 0.4)}`)}
    ${cloth('592,396! 620,510 644,600 676,680 716,742 754,782! 728,806 696,818 664,818! 660,760 646,690 628,600 604,510!', 'url(#capeFlap)', patch('M600 480 L640 640 L668 820 L690 814 C690 760 670 700 650 640Z', '#2d0613', 0.4))}`,
}
const cape = {
  name: 'cape',
  box: [0, 370, 370, 440] as Part['box'],
  pivot: [440, 400] as Part['pivot'],
  svg: cloth('330,396! 276,478 206,546 128,594 58,630 22,680 28,748! 62,738 94,750 122,790! 140,716 178,646 232,576 290,490 344,420!', 'url(#capeOut)',
    `${patch('M344 410 C290 520 200 600 140 680 L122 790 L160 690 L300 490Z', '#2d0613', 0.45)}${nib([262, 512], [170, 596], [78, 662], 7, '#c25a70', 0.55)}${nib([226, 566], [150, 640], [98, 716], 5, '#2d0613', 0.5)}`),
}

const parts: Record<string, string> = {
  legL: leg('legL'),
  legR: leg('legR'),
  hat: painted(drawn('hat'), { ...straw, '#dca45c': '#c63a45', '#ffdd9c': '#ee766a', '#a54c84': '#cc3f48', '#f0a9cf': '#ffb3a4', '#3f173a': '#4f1220', '#dfe7ff': '#fffbe6' }),
  head: headUnder('#7a5424', '#7a4a1c', '#fff0c0'),
  hatTip: painted(drawn('hatTip'), straw),
}

export const moonScholarStrawArt: RigArt = {
  ...mageGirlArt,
  defs: ownDefs + moonScholarArt.defs, // the first gradient with a name wins
  parts: moonScholarArt.parts.flatMap((part) => (part.name === 'cape' ? [capeFar, cape] : { ...part, svg: parts[part.name] ?? part.svg })),
}
