import { axolotlArt } from '../art/axolotl'
import { bumblebeeArt } from '../art/bumblebee'
import { butterflyArt, caterpillarArt } from '../art/caterpillar'
import { chinchillaArt } from '../art/chinchilla'
import { effects } from '../art/effects'
import { falconArt } from '../art/falcon'
import { daisyArt, roseArt } from '../art/flowers'
import { frogBassArt, frogSopranoArt, frogTenorArt } from '../art/frogs'
import { golemArt } from '../art/golem'
import { jellyfishArt } from '../art/jellyfish'
import { knightArt } from '../art/knight'
import { mageArt } from '../art/mage'
import { mageGirlArt } from '../art/mage-girl'
import { mageGirlKneelingArt } from '../art/mage-girl-kneeling'
import { mageGirlVictoryArt } from '../art/mage-girl-victory'
import { mageKneelingArt } from '../art/mage-kneeling'
import { mageVictoryArt } from '../art/mage-victory'
import { magpieArt } from '../art/magpie'
import { moleArt, moleMoundArt } from '../art/mole'
import { mushroomBlueArt, mushroomGoldArt, mushroomPurpleArt, mushroomRedArt } from '../art/mushroom'
import { oakArt } from '../art/oak'
import { otterArt } from '../art/otter'
import { queenArt } from '../art/queen'
import { partSvg, type RigArt } from '../art/rig'
import { scenery } from '../art/scenery'
import { skunkArt } from '../art/skunk'
import { slimeArt } from '../art/slime'
import { snailArt } from '../art/snail'
import { squirrelArt } from '../art/squirrel'
import { stagArt } from '../art/stag'
import { titleArt } from '../art/title'
import titleBackground from '../images/title.webp'

/** They are drawn on the same spot, so together they are one character. The mound is hidden until the mole digs in. */
const moleAndMound: RigArt = {
  ...moleMoundArt, // its colours include those of the mole
  parts: [...moleArt.parts, ...moleMoundArt.parts.map((part) => ({ ...part, name: `mound.${part.name}`, parent: part.parent && `mound.${part.parent}`, hidden: part.hidden || !part.parent }))],
}

export const RIGS: Record<string, RigArt> = {
  mage: mageArt,
  mageKneeling: mageKneelingArt,
  mageVictory: mageVictoryArt,
  mageGirl: mageGirlArt,
  mageGirlKneeling: mageGirlKneelingArt,
  mageGirlVictory: mageGirlVictoryArt,
  jellyfish: jellyfishArt,
  mushroomRed: mushroomRedArt,
  mushroomBlue: mushroomBlueArt,
  mushroomGold: mushroomGoldArt,
  golem: golemArt,
  queen: queenArt,
  stag: stagArt,
  bumblebee: bumblebeeArt,
  snail: snailArt,
  frogBass: frogBassArt,
  frogTenor: frogTenorArt,
  frogSoprano: frogSopranoArt,
  axolotl: axolotlArt,
  daisy: daisyArt,
  rose: roseArt,
  slime: slimeArt,
  chinchilla: chinchillaArt,
  squirrel: squirrelArt,
  caterpillar: caterpillarArt,
  butterfly: butterflyArt,
  mole: moleAndMound,
  magpie: magpieArt,
  oak: oakArt,
  knight: knightArt,
  falcon: falconArt,
  otter: otterArt,
  skunk: skunkArt,
  mushroomPurple: mushroomPurpleArt,
}

/** Turns all SVG art into canvases that Phaser can use as textures. */
export async function drawTextures(): Promise<Map<string, HTMLCanvasElement>> {
  const sources = new Map<string, string>()
  for (const [name, art] of Object.entries(RIGS)) {
    for (const part of art.parts) sources.set(`${name}.${part.name}`, partSvg(art, part, art.textureScale))
  }
  for (const layer of scenery) sources.set(`scenery.${layer.name}`, layer.svg)
  for (const [name, source] of Object.entries(effects)) sources.set(name, source)
  for (const name of ['cardRed', 'cardBlue', 'cardGold', 'cardViolet'] as const) sources.set(name, titleArt[name])

  const drawn = [...sources].map(async ([key, source]) => [key, await rasterize(key, source)] as const)
  return new Map(await Promise.all([...drawn, toCanvas('titleBackground', titleBackground).then((canvas) => ['titleBackground', canvas] as const)]))
}

async function rasterize(key: string, source: string): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }))
  try {
    return await toCanvas(key, url)
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function toCanvas(key: string, url: string): Promise<HTMLCanvasElement> {
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    canvas.getContext('2d')!.drawImage(image, 0, 0)
    return canvas
  } catch (cause) {
    throw new Error(`Could not draw "${key}"`, { cause })
  }
}
