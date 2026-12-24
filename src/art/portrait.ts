import { uri } from './icon'
import { mageArt } from './mage'
import { mageGirlArt } from './mage-girl'
import { svg } from './rig'

const LEFT_OUT = ['staffArm', 'swirl', 'orb']
const FRAMES = { mage: { art: mageArt, view: '358 72 292 292' }, mageGirl: { art: mageGirlArt, view: '352 88 270 270' } }

/** Head and shoulders of a mage, cut from the same drawing as on the battlefield. */
export function portrait(name: keyof typeof FRAMES): string {
  const { art, view } = FRAMES[name]
  const parts = art.parts.filter((part) => !part.hidden && !LEFT_OUT.includes(part.name))
  return uri(svg(view, 300, 300, art.defs, parts.map((part) => part.svg).join('')))
}
