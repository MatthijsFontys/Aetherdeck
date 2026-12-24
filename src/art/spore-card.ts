import { uri } from './icon'
import { mushroomPurpleArt } from './mushroom'
import { gradient, radial, svg } from './rig'

const spore = (x: number, y: number, r: number) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#cardSpore)"/>`
const mushroom = mushroomPurpleArt.parts.filter((part) => !part.hidden).map((part) => part.svg).join('')

/** Picture of the Spore card. It is the only card without a painting, because an enemy makes it. */
export const sporeArt = uri(
  svg(
    '0 0 378 294', 378, 294,
    mushroomPurpleArt.defs + gradient('dusk', [[0, '#2c1850'], [1, '#5b2f86']]) + radial('halo', [[0, '#e6a8ff', 0.75], [1, '#e6a8ff', 0]]) + radial('cardSpore', [[0, '#ffffff'], [0.3, '#f6ffb0'], [0.55, '#c8f04a', 0.75], [1, '#c8f04a', 0]]),
    `<rect width="378" height="294" fill="url(#dusk)"/>
     <circle cx="189" cy="130" r="170" fill="url(#halo)"/>
     <path d="M0 250 Q100 222 200 238 T378 232 V294 H0Z" fill="#3a1d62"/>
     <g transform="translate(74 26) scale(.48)">${mushroom}</g>
     ${spore(44, 74, 20)}${spore(78, 156, 13)}${spore(336, 60, 17)}${spore(318, 172, 22)}${spore(52, 226, 16)}${spore(352, 236, 12)}${spore(284, 24, 11)}`,
  ),
)
