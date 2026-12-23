import { bumblebeeArt } from '../art/bumblebee'
import { still } from '../art/enemy-pictures'
import { daisyArt, roseArt } from '../art/flowers'
import { magpieArt } from '../art/magpie'
import { moleArt, moleMoundArt } from '../art/mole'
import { mushroomPurpleArt } from '../art/mushroom'
import { slimeArt } from '../art/slime'
import { snailArt } from '../art/snail'
import { stagArt } from '../art/stag'
import { frogBassArt, frogSopranoArt, frogTenorArt } from '../art/frogs'
import { butterflyArt, caterpillarArt } from '../art/caterpillar'
import { oakArt } from '../art/oak'
import { knightArt } from '../art/knight'
import { otterArt } from '../art/otter'
import { squirrelArt } from '../art/squirrel'
import { falconArt } from '../art/falcon'
import { axolotlArt } from '../art/axolotl'
import { chinchillaArt } from '../art/chinchilla'
import { skunkArt } from '../art/skunk'
import type { RigArt } from '../art/rig'

/** Enemies that are drawn, but not in the game yet. The scale is the one they need on the stage. */
const DRAWN = {
  bumblebee: { art: bumblebeeArt, scale: 0.18 },
  daisy: { art: daisyArt, scale: 0.243 },
  rose: { art: roseArt, scale: 0.243 },
  slime: { art: slimeArt, scale: 0.28 },
  mole: { art: moleArt, scale: 0.262 },
  moleMound: { art: moleMoundArt, scale: 0.262 },
  snail: { art: snailArt, scale: 0.235 },
  magpie: { art: magpieArt, scale: 0.25 },
  mushroomPurple: { art: mushroomPurpleArt, scale: 0.26 },
  stag: { art: stagArt, scale: 0.257 },
  frogBass: { art: frogBassArt, scale: 0.265 },
  frogTenor: { art: frogTenorArt, scale: 0.26 },
  frogSoprano: { art: frogSopranoArt, scale: 0.264 },
  caterpillar: { art: caterpillarArt, scale: 0.225 },
  butterfly: { art: butterflyArt, scale: 0.23 },
  oak: { art: oakArt, scale: 0.285 },
  knight: { art: knightArt, scale: 0.28 },
  otter: { art: otterArt, scale: 0.247 },
  squirrel: { art: squirrelArt, scale: 0.24 },
  falcon: { art: falconArt, scale: 0.232 },
  axolotl: { art: axolotlArt, scale: 0.245 },
  chinchilla: { art: chinchillaArt, scale: 0.226 },
  skunk: { art: skunkArt, scale: 0.237 },
} satisfies Record<string, { art: RigArt; scale: number }>

export type DrawnIdea = keyof typeof DRAWN

/** The whole drawing with its feet on the lower edge, at the size it has in a fight. */
function picture({ art, scale }: { art: RigArt; scale: number }) {
  const boxes = art.parts.filter((part) => !part.hidden).map((part) => part.box)
  const left = Math.min(...boxes.map(([x]) => x))
  const top = Math.min(...boxes.map(([, y]) => y))
  const width = Math.max(...boxes.map(([x, , w]) => x + w)) - left
  const height = Math.max(...boxes.map(([, y, , h]) => y + h)) - top
  return { src: still(art, [left, top, width, height]), width: width * scale }
}

export const ideaPictures = Object.fromEntries(Object.entries(DRAWN).map(([name, drawn]) => [name, picture(drawn)])) as Record<DrawnIdea, { src: string; width: number }>
