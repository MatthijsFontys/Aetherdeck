import type { LookName } from '../battlefield/foes'
import type { School } from './cards'

export type Intent =
  /** `choir` is the damage while one, two or three of them are left. With `throws` it hits once for every acorn it has. `steals` is a number of coins. `foiled` is the damage once you played the marked card. `cleanses` washes away its Burn and your block before the blow. */
  | { kind: 'attack'; damage: number; hits: number; block?: number; choir?: number[]; throws?: boolean; steals?: number; foiled?: number; cleanses?: boolean }
  | { kind: 'guard'; block: number }
  | { kind: 'puff'; block: number; strength: number }
  /** Heals itself and everyone who fights with it. */
  | { kind: 'heal'; amount: number }
  | { kind: 'bathe' }
  | { kind: 'eat' }
  /** Goes underground, until its next attack. */
  | { kind: 'dig' }
  /** Leaves the fight, with everything it stole. */
  | { kind: 'flee' }
  /** You draw this many cards less next turn. */
  | { kind: 'sleep'; less: number }
  /** You lose this much more health at the end of every turn. */
  | { kind: 'stink'; amount: number }
  /** Puts a card in your draw pile that you cannot play. */
  | { kind: 'spore' }
  /** Lifts its sword for the next blow. */
  | { kind: 'raise' }
  /** Finds acorns to throw later. */
  | { kind: 'gather'; acorns: number }
  | { kind: 'summon'; helper: EnemyDef; count: number }

export interface EnemyDef {
  /** Which character to show. */
  look: LookName
  name: string
  hp: number
  /** What the player earns by winning. */
  coins: number
  /** Makes all its attacks this many times as strong. Used on the second map. */
  power?: number
  /** Repeats in this order. Strength makes every next round hit harder. */
  pattern: Intent[]
  /** What it does instead when it is the last one left. */
  alone?: Intent[]
  /** Dusty again after every turn, from its first dust bath on. The first card that hits it then only blows away the dust. */
  dusty?: boolean
  /** Every turn its roots hold a card in your hand. */
  roots?: boolean
  /** What it has when the fight starts. */
  acorns?: number
  /** At half health it splits into two of these. */
  splits?: EnemyDef
  /** Turns into this after its last step. */
  becomes?: EnemyDef
  /** Leaves when the others are beaten. */
  isHelper?: boolean
  /** Its special rule, for the compendium. */
  rule?: string
  /** The same in a few words, for when you point at it in a fight. */
  hint?: string
  /** Has another colour every turn. Damage of the colour it has now is weak, see `WEAK`. */
  colors?: School[]
  /** Another stance every turn, see `STANCES`. */
  stances?: Stance[]
  /** Holds another potion every turn, in the order of its pattern. */
  potions?: Potion[]
  /** Its block is not removed at the start of its turn. */
  keepsBlock?: boolean
  /** At the end of your turn it heals half of the health it lost in that turn. */
  regrows?: boolean
}

/** The order in which the Crystal Stag changes colour. */
export const STAG_COLORS: School[] = ['fire', 'storm', 'ward', 'arcane']
/** What is left of the damage when it has the same colour. */
export const WEAK = 0.25

/** How much of the damage gets through to the Rusty Knight. */
export const STANCES = {
  shield: { name: 'Shield up', takes: 0.5, means: 'half damage' },
  sword: { name: 'Sword up', takes: 2, means: 'double damage' },
}
export type Stance = keyof typeof STANCES

/** The stance of an enemy now, or `later` turns from now. */
export const stanceOf = ({ def, step }: { def: EnemyDef; step: number }, later = 0): Stance | undefined => def.stances?.[(step + later) % def.stances.length]

export type Potion = 'fire' | 'heal' | 'sleep' | 'cleanse'

/** The potion an enemy holds now, or `later` turns from now. */
export const potionOf = ({ def, step }: { def: EnemyDef; step: number }, later = 0): Potion | undefined => def.potions?.[(step + later) % def.potions.length]

/** A squirrel drops an acorn when one hit does this much damage. */
export const DROPS_AT = 10

export const coinText = (coins: number) => `${coins} ${coins === 1 ? 'coin' : 'coins'}`

/** The colour an enemy has now, or `later` turns from now. */
export const colorOf = ({ def, step }: { def: EnemyDef; step: number }, later = 0): School | undefined => def.colors?.[(step + later) % def.colors.length]

const smallJelly: EnemyDef = {
  look: 'smallJelly',
  name: 'Little Jelly',
  hp: 14,
  coins: 0,
  pattern: [{ kind: 'attack', damage: 4, hits: 1 }],
  isHelper: true,
}

const butterfly: EnemyDef = {
  look: 'butterfly',
  name: 'Butterfly',
  hp: 45,
  coins: 25,
  pattern: [{ kind: 'attack', damage: 5, hits: 3 }],
}

const smallSlime: EnemyDef = {
  look: 'smallSlime',
  name: 'Small Slime',
  hp: 22, // but they share what the big one has left
  coins: 13,
  pattern: [
    { kind: 'attack', damage: 5, hits: 1 },
    { kind: 'attack', damage: 3, hits: 1, block: 4 },
  ],
}

const frog = (look: LookName, name: string): EnemyDef => ({
  look,
  name,
  hp: 18,
  coins: 10,
  rule: 'The more frogs sing, the harder they hit. Alone it hardly hurts.',
  hint: 'Hits harder with more frogs',
  pattern: [{ kind: 'attack', damage: 4, hits: 1, choir: [1, 3, 4] }],
})

export const ENEMIES = {
  jellyfish: {
    look: 'jellyfish',
    name: 'Cloud Jelly',
    hp: 60,
    coins: 25,
    pattern: [
      { kind: 'attack', damage: 8, hits: 1 },
      { kind: 'attack', damage: 4, hits: 3 },
      { kind: 'puff', block: 8, strength: 3 },
    ],
  },
  mushroomRed: {
    look: 'mushroomRed',
    name: 'Red Cap',
    hp: 22,
    coins: 10,
    pattern: [
      { kind: 'attack', damage: 5, hits: 1 },
      { kind: 'attack', damage: 7, hits: 1 },
    ],
  },
  mushroomBlue: {
    look: 'mushroomBlue',
    name: 'Blue Cap',
    hp: 26,
    coins: 10,
    pattern: [
      { kind: 'guard', block: 8 },
      { kind: 'attack', damage: 4, hits: 1, block: 4 },
    ],
  },
  mushroomGold: {
    look: 'mushroomGold',
    name: 'Gold Cap',
    hp: 18,
    coins: 10,
    pattern: [
      { kind: 'puff', block: 0, strength: 2 },
      { kind: 'attack', damage: 3, hits: 2 },
    ],
  },
  mushroomPurple: {
    look: 'mushroomPurple',
    name: 'Spore Cap',
    hp: 20,
    coins: 10,
    rule: 'Puts Spore cards in your deck, which you cannot play. They are gone after the fight.',
    hint: 'Puts Spores in your deck',
    pattern: [{ kind: 'spore' }, { kind: 'attack', damage: 4, hits: 1 }],
  },
  bumblebee: {
    look: 'bumblebee',
    name: 'Bumblebee',
    hp: 10,
    coins: 7,
    rule: 'Every third turn it gets angrier, and stings harder.',
    hint: 'Gets stronger every third turn',
    pattern: [
      { kind: 'attack', damage: 4, hits: 1 },
      { kind: 'attack', damage: 4, hits: 1 },
      { kind: 'puff', block: 0, strength: 2 },
    ],
  },
  snail: {
    look: 'snail',
    name: 'Snail Knight',
    hp: 38,
    coins: 25,
    keepsBlock: true,
    rule: 'Its block stays between turns.',
    hint: 'Keeps its block',
    pattern: [
      { kind: 'attack', damage: 8, hits: 1, block: 12 },
      { kind: 'attack', damage: 12, hits: 1 },
      { kind: 'guard', block: 12 },
    ],
  },
  frogBass: frog('frogBass', 'Bass Frog'),
  frogTenor: frog('frogTenor', 'Tenor Frog'),
  frogSoprano: frog('frogSoprano', 'Soprano Frog'),
  axolotl: {
    look: 'axolotl',
    name: 'Axolotl',
    hp: 44,
    coins: 25,
    regrows: true,
    rule: 'At the end of your turn it heals half of the damage you did in that turn.',
    hint: 'Heals half of the damage you deal',
    pattern: [
      { kind: 'attack', damage: 8, hits: 1 },
      { kind: 'attack', damage: 4, hits: 2 },
    ],
  },
  rose: {
    look: 'rose',
    name: 'Rose',
    hp: 34,
    coins: 14,
    pattern: [{ kind: 'attack', damage: 9, hits: 1 }],
  },
  daisy: {
    look: 'daisy',
    name: 'Daisy',
    hp: 30,
    coins: 14,
    rule: 'Heals Rose and herself every turn. When she is alone, she attacks instead.',
    hint: 'Heals Rose. Attacks when alone',
    pattern: [{ kind: 'heal', amount: 8 }],
    alone: [{ kind: 'attack', damage: 6, hits: 1 }],
  },
  slime: {
    look: 'slime',
    name: 'Meadow Slime',
    hp: 44,
    coins: 26,
    splits: smallSlime,
    rule: 'At half health it splits into two small slimes, who share the health, block and Burn it has left.',
    hint: 'Splits in two at half health',
    pattern: [
      { kind: 'attack', damage: 9, hits: 1 },
      { kind: 'guard', block: 10 },
    ],
  },
  chinchilla: {
    look: 'chinchilla',
    name: 'Dusty Chinchilla',
    hp: 42,
    coins: 25,
    dusty: true,
    rule: 'After its dust bath, the first card that hits it each turn only blows away the dust.',
    hint: 'The first card each turn only removes its dust',
    pattern: [
      { kind: 'bathe' },
      { kind: 'attack', damage: 6, hits: 2 },
      { kind: 'attack', damage: 11, hits: 1 },
    ],
  },
  squirrel: {
    look: 'squirrel',
    name: 'Acorn Squirrel',
    hp: 46,
    coins: 25,
    acorns: 2,
    rule: `Collects 4 acorns, and then throws them all. Every hit of ${DROPS_AT} damage or more makes it drop one.`,
    hint: `Hit it for ${DROPS_AT} or more to knock an acorn loose`,
    pattern: [
      { kind: 'gather', acorns: 2 },
      { kind: 'attack', damage: 6, hits: 0, throws: true },
      { kind: 'gather', acorns: 2 },
    ],
  },
  caterpillar: {
    look: 'caterpillar',
    name: 'Hungry Caterpillar',
    hp: 74,
    coins: 25,
    becomes: butterfly,
    rule: 'After three meals it becomes a butterfly, with new health and three hits every turn. Its Burn stays.',
    hint: 'Three meals, and it becomes a butterfly',
    pattern: [{ kind: 'eat' }, { kind: 'eat' }, { kind: 'eat' }],
  },
  mole: {
    look: 'mole',
    name: 'Mole',
    hp: 46,
    coins: 25,
    rule: 'Hides underground every other turn. Your cards and relics cannot hit it there, so you can only play cards that help yourself. Burn still works.',
    hint: 'Underground, only Burn can hurt it',
    pattern: [{ kind: 'attack', damage: 12, hits: 1 }, { kind: 'dig' }],
  },
  magpie: {
    look: 'magpie',
    name: 'Greedy Magpie',
    hp: 58,
    coins: 20,
    rule: 'Steals your coins, and flies away with them on its third turn. Beat it before that to get them back, and some of its own.',
    hint: 'Flees with your coins on its third turn',
    pattern: [{ kind: 'attack', damage: 7, hits: 1, steals: 5 }, { kind: 'attack', damage: 7, hits: 1, steals: 5 }, { kind: 'flee' }],
  },
  falcon: {
    look: 'falcon',
    name: 'Storm Falcon',
    hp: 56,
    coins: 25,
    rule: 'Marks one of your cards before it dives. Play that card in the same turn, and the dive is much weaker.',
    hint: 'Play the marked card to weaken its dive',
    pattern: [
      { kind: 'attack', damage: 18, hits: 1, foiled: 5 },
      { kind: 'attack', damage: 5, hits: 2 },
    ],
  },
  otter: {
    look: 'otter',
    name: 'Otter Alchemist',
    hp: 58,
    coins: 25,
    potions: ['fire', 'heal', 'sleep', 'cleanse'],
    rule: 'Uses another potion every turn, always in the same order: fire, healing, sleep, cleansing.',
    hint: 'Uses another potion every turn',
    pattern: [
      { kind: 'attack', damage: 12, hits: 1 },
      { kind: 'heal', amount: 10 },
      { kind: 'sleep', less: 2 },
      { kind: 'attack', damage: 8, hits: 1, cleanses: true },
    ],
  },
  skunk: {
    look: 'skunk',
    name: 'Skunk',
    hp: 54,
    coins: 25,
    rule: 'Its stink piles up. At the end of every turn you lose that much health, and block does not help.',
    hint: 'Its stink ignores block',
    pattern: [
      { kind: 'stink', amount: 2 },
      { kind: 'attack', damage: 10, hits: 1 },
      { kind: 'stink', amount: 3 },
    ],
  },
  golem: {
    look: 'golem',
    name: 'Mossy Golem',
    hp: 75,
    coins: 35,
    pattern: [
      { kind: 'attack', damage: 8, hits: 1, block: 14 },
      { kind: 'guard', block: 22 },
      { kind: 'attack', damage: 18, hits: 1 },
    ],
  },
  stag: {
    look: 'stag',
    name: 'Crystal Stag',
    hp: 105,
    coins: 35,
    colors: STAG_COLORS,
    rule: 'Its crystals change colour every turn. Cards of the colour they have now only do 25% of their damage. Burn counts as Fire.',
    hint: 'Resists the colour of its crystals',
    pattern: [
      { kind: 'attack', damage: 12, hits: 1 },
      { kind: 'guard', block: 10 },
      { kind: 'attack', damage: 7, hits: 2 },
    ],
  },
  oak: {
    look: 'oak',
    name: 'Old Oak',
    hp: 105,
    coins: 35,
    roots: true,
    rule: 'Every turn its roots hold one of your cards, and you cannot play that card this turn.',
    hint: 'Roots one of your cards every turn',
    pattern: [
      { kind: 'attack', damage: 7, hits: 2 },
      { kind: 'heal', amount: 8 },
    ],
  },
  knight: {
    look: 'knight',
    name: 'Rusty Knight',
    hp: 120,
    coins: 35,
    stances: ['shield', 'sword'],
    rule: 'With its shield up it takes half damage. With its sword up it takes double damage. That is also true for Burn and relics.',
    hint: 'Shield up: half damage. Sword up: double damage',
    pattern: [{ kind: 'raise' }, { kind: 'attack', damage: 20, hits: 1 }],
  },
  queen: {
    look: 'queen',
    name: 'Queen Jelly',
    hp: 150,
    coins: 80,
    pattern: [
      { kind: 'summon', helper: smallJelly, count: 2 },
      { kind: 'attack', damage: 6, hits: 2 },
      { kind: 'puff', block: 12, strength: 2 },
      { kind: 'attack', damage: 16, hits: 1 },
    ],
  },
} satisfies Record<string, EnemyDef>

/** The same enemy on the second map, and also what comes out of it. */
export const tougher = (def: EnemyDef): EnemyDef => ({ ...def, hp: Math.round(def.hp * 1.3), power: 1.25, splits: def.splits && tougher(def.splits), becomes: def.becomes && tougher(def.becomes) })

/** Who you meet in one fight. */
export interface Encounter {
  id: string
  /** The kind of stop on the map where you can meet them. */
  stop: 'battle' | 'elite' | 'boss'
  name: string
  enemies: EnemyDef[]
  /** Where they stand, from left to right on the stage. Places without an enemy are for helpers. */
  places: number[]
}

export const ENCOUNTERS: Encounter[] = [
  { id: 'jelly', stop: 'battle', name: 'Cloud Jelly', enemies: [ENEMIES.jellyfish], places: [890] },
  { id: 'mushrooms', stop: 'battle', name: 'Mushroom Group', enemies: [ENEMIES.mushroomRed, ENEMIES.mushroomBlue, ENEMIES.mushroomGold], places: [680, 888, 1096] },
  { id: 'spores', stop: 'battle', name: 'Spore Group', enemies: [ENEMIES.mushroomRed, ENEMIES.mushroomBlue, ENEMIES.mushroomPurple], places: [680, 888, 1096] },
  { id: 'bees', stop: 'battle', name: 'Bumblebees', enemies: Array(4).fill(ENEMIES.bumblebee), places: [625, 795, 965, 1135] },
  { id: 'snail', stop: 'battle', name: 'Snail Knight', enemies: [ENEMIES.snail], places: [890] },
  { id: 'frogs', stop: 'battle', name: 'Frog Choir', enemies: [ENEMIES.frogBass, ENEMIES.frogTenor, ENEMIES.frogSoprano], places: [700, 885, 1070] },
  { id: 'axolotl', stop: 'battle', name: 'Axolotl', enemies: [ENEMIES.axolotl], places: [890] },
  { id: 'flowers', stop: 'battle', name: 'Daisy and Rose', enemies: [ENEMIES.rose, ENEMIES.daisy], places: [780, 985] },
  { id: 'slime', stop: 'battle', name: 'Meadow Slime', enemies: [ENEMIES.slime], places: [890, 790, 990] },
  { id: 'chinchilla', stop: 'battle', name: 'Dusty Chinchilla', enemies: [ENEMIES.chinchilla], places: [890] },
  { id: 'squirrel', stop: 'battle', name: 'Acorn Squirrel', enemies: [ENEMIES.squirrel], places: [890] },
  { id: 'caterpillar', stop: 'battle', name: 'Hungry Caterpillar', enemies: [ENEMIES.caterpillar], places: [890] },
  { id: 'mole', stop: 'battle', name: 'Mole', enemies: [ENEMIES.mole], places: [890] },
  { id: 'magpie', stop: 'battle', name: 'Greedy Magpie', enemies: [ENEMIES.magpie], places: [890] },
  { id: 'falcon', stop: 'battle', name: 'Storm Falcon', enemies: [ENEMIES.falcon], places: [890] },
  { id: 'otter', stop: 'battle', name: 'Otter Alchemist', enemies: [ENEMIES.otter], places: [890] },
  { id: 'skunk', stop: 'battle', name: 'Skunk', enemies: [ENEMIES.skunk], places: [890] },
  { id: 'golem', stop: 'elite', name: 'Mossy Golem', enemies: [ENEMIES.golem], places: [890] },
  { id: 'stag', stop: 'elite', name: 'Crystal Stag', enemies: [ENEMIES.stag], places: [890] },
  { id: 'oak', stop: 'elite', name: 'Old Oak', enemies: [ENEMIES.oak], places: [890] },
  { id: 'knight', stop: 'elite', name: 'Rusty Knight', enemies: [ENEMIES.knight], places: [890] },
  { id: 'queen', stop: 'boss', name: 'Queen Jelly', enemies: [ENEMIES.queen], places: [890, 672, 1108] },
]
