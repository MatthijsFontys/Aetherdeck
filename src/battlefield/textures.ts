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
import { partSheet, svgSheet, type Place, type RigArt, type Sheet } from '../art/rig'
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
  for (const layer of scenery) sources.set(`scenery.${layer.name}`, layer.svg)
  for (const [name, source] of Object.entries(effects)) sources.set(name, source)
  for (const name of ['cardRed', 'cardBlue', 'cardGold', 'cardViolet'] as const) sources.set(name, titleArt[name])

  const characters = Object.entries(RIGS).map(([name, art]) => cutUp(name, art.parts.map((part) => `${name}.${part.name}`), partSheet(art)))
  const others = cutUp('effects and scenery', [...sources.keys()], svgSheet([...sources.values()]))
  const title = load('titleBackground', titleBackground).then((image) => [['titleBackground', cut(image)] as const])
  return new Map((await Promise.all([...characters, others, title])).flat())
}

/** Draws the sheet once, because cutting from the SVG itself would draw all of it for every piece. */
async function cutUp(name: string, keys: string[], { svg, places }: Sheet) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const sheet = cut(await load(name, url))
    return keys.map((key, i) => [key, cut(sheet, places[i])] as const)
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function load(key: string, url: string): Promise<HTMLImageElement> {
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    return image
  } catch (cause) {
    throw new Error(`Could not draw "${key}"`, { cause })
  }
}

/** Copies one place of a picture, or all of it. */
function cut(image: HTMLImageElement | HTMLCanvasElement, { x, y, w, h }: Place = { x: 0, y: 0, w: image.width, h: image.height }): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d')!.drawImage(image, x, y, w, h, 0, 0, w, h)
  return canvas
}
