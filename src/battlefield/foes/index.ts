import { axolotl } from './axolotl'
import { bumblebee } from './bumblebee'
import { butterfly, caterpillar } from './caterpillar'
import { chinchilla } from './chinchilla'
import { falcon } from './falcon'
import { daisy, rose } from './flowers'
import { frogBass, frogSoprano, frogTenor } from './frogs'
import { golem } from './golem'
import { jellyfish, queenJelly, smallJelly } from './jellyfish'
import { knight } from './knight'
import type { Look } from './look'
import { magpie } from './magpie'
import { mole } from './mole'
import { mushrooms, sporeMushroom } from './mushroom'
import { oak } from './oak'
import { otter } from './otter'
import { skunk } from './skunk'
import { slime, smallSlime } from './slime'
import { snail } from './snail'
import { squirrel } from './squirrel'
import { stag } from './stag'

/** Every enemy, by the name that combat/enemies.ts uses. */
export const LOOKS = {
  jellyfish,
  smallJelly,
  mushroomRed: mushrooms('mushroomRed', [0xff7a5c, 0xffe0c8]),
  mushroomBlue: mushrooms('mushroomBlue', [0x6fb4ff, 0xe0f0ff]),
  mushroomGold: mushrooms('mushroomGold', [0xffc94a, 0xfff2c4]),
  golem,
  queen: queenJelly,
  stag,
  bumblebee,
  snail,
  frogBass,
  frogTenor,
  frogSoprano,
  axolotl,
  daisy,
  rose,
  slime,
  smallSlime,
  chinchilla,
  squirrel,
  caterpillar,
  butterfly,
  mole,
  magpie,
  oak,
  knight,
  falcon,
  otter,
  skunk,
  mushroomPurple: sporeMushroom,
} satisfies Record<string, Look>

export type LookName = keyof typeof LOOKS
