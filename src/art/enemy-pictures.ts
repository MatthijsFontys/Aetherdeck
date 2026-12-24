import type { LookName } from '../battlefield/foes'
import type { Potion } from '../combat/enemies'
import { axolotlArt } from './axolotl'
import { bumblebeeArt } from './bumblebee'
import { butterflyArt, caterpillarArt } from './caterpillar'
import { chinchillaArt } from './chinchilla'
import { falconArt } from './falcon'
import { daisyArt, roseArt } from './flowers'
import { frogBassArt, frogSopranoArt, frogTenorArt } from './frogs'
import { golemArt } from './golem'
import { uri } from './icon'
import { jellyfishArt } from './jellyfish'
import { knightArt } from './knight'
import { magpieArt } from './magpie'
import { moleArt } from './mole'
import { mushroomBlueArt, mushroomGoldArt, mushroomPurpleArt, mushroomRedArt } from './mushroom'
import { oakArt } from './oak'
import { otterArt } from './otter'
import { queenArt } from './queen'
import { svg, type RigArt } from './rig'
import { skunkArt } from './skunk'
import { slimeArt } from './slime'
import { snailArt } from './snail'
import { squirrelArt } from './squirrel'
import { stagArt } from './stag'

/** A still picture of a character, for menus. `view` is the part of the drawing to show: x, y, width, height. */
export const still = (art: RigArt, view: [number, number, number, number]) =>
  uri(svg(view.join(' '), 240, (240 * view[3]) / view[2], art.defs, art.parts.filter((part) => !part.hidden).map((part) => part.svg).join('')))

const jelly = still(jellyfishArt, [0, 0, 960, 992])
const slime = still(slimeArt, [-40, -70, 760, 600])

export const enemyPictures: Record<LookName, string> = {
  jellyfish: jelly,
  smallJelly: jelly,
  mushroomRed: still(mushroomRedArt, [0, 0, 484, 520]),
  mushroomBlue: still(mushroomBlueArt, [0, 0, 484, 520]),
  mushroomGold: still(mushroomGoldArt, [0, 0, 484, 520]),
  golem: still(golemArt, [0, 0, 980, 980]),
  queen: still(queenArt, [0, 0, 1154, 1362]),
  stag: still(stagArt, [10, -60, 930, 1080]),
  snail: still(snailArt, [-110, -50, 960, 750]),
  frogBass: still(frogBassArt, [-40, 0, 480, 510]),
  frogTenor: still(frogTenorArt, [-20, 0, 500, 510]),
  frogSoprano: still(frogSopranoArt, [0, 0, 480, 510]),
  axolotl: still(axolotlArt, [-30, -10, 800, 600]),
  daisy: still(daisyArt, [-40, -20, 560, 610]),
  rose: still(roseArt, [-120, -30, 600, 650]),
  slime,
  smallSlime: slime,
  chinchilla: still(chinchillaArt, [-20, -20, 780, 680]),
  squirrel: still(squirrelArt, [-20, -20, 680, 640]),
  caterpillar: still(caterpillarArt, [0, -60, 780, 530]),
  butterfly: still(butterflyArt, [-30, -70, 960, 880]),
  mole: still(moleArt, [-70, 0, 760, 630]),
  magpie: still(magpieArt, [30, 10, 830, 690]),
  oak: still(oakArt, [-20, -30, 940, 1000]),
  knight: still(knightArt, [150, -50, 960, 1080]),
  falcon: still(falconArt, [50, -130, 870, 870]),
  otter: still(otterArt, [-20, 30, 660, 680]),
  skunk: still(skunkArt, [-30, -40, 720, 740]),
  mushroomPurple: still(mushroomPurpleArt, [0, 0, 484, 520]),
  bumblebee: still(bumblebeeArt, [20, -70, 480, 520]),
}

const potion = (name: string) => still({ ...otterArt, parts: otterArt.parts.filter((part) => part.name === name).map((part) => ({ ...part, hidden: false })) }, [-4, 50, 192, 230])

export const potionPictures: Record<Potion, string> = {
  fire: potion('potionFire'),
  heal: potion('potionHeal'),
  sleep: potion('potionSleep'),
  cleanse: potion('potionCleanse'),
}
