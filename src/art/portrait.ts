import { uri } from './icon'
import { mageArt } from './mage'
import { svg } from './rig'

/** Head and shoulders of the mage, cut from the same drawing as on the battlefield. */
const LEFT_OUT = ['staffArm', 'swirl', 'orb']
const parts = mageArt.parts.filter((part) => !part.hidden && !LEFT_OUT.includes(part.name))

export const portrait = uri(svg('358 72 292 292', 300, 300, mageArt.defs, parts.map((part) => part.svg).join('')))
