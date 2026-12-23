import type { LookName } from '../battlefield/foes'

export type Intent =
  | { kind: 'attack'; damage: number; hits: number; block?: number }
  | { kind: 'guard'; block: number }
  | { kind: 'puff'; block: number; strength: number }
  | { kind: 'summon'; helper: EnemyDef; count: number }

export interface EnemyDef {
  /** Which character to show. */
  look: LookName
  name: string
  hp: number
  /** What the player earns by winning. */
  coins: number
  /** Repeats in this order. Strength makes every next round hit harder. */
  pattern: Intent[]
  /** Leaves when the others are beaten. */
  isHelper?: boolean
}

const smallJelly: EnemyDef = {
  look: 'smallJelly',
  name: 'Little Jelly',
  hp: 14,
  coins: 0,
  pattern: [{ kind: 'attack', damage: 4, hits: 1 }],
  isHelper: true,
}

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
  { id: 'golem', stop: 'elite', name: 'Mossy Golem', enemies: [ENEMIES.golem], places: [890] },
  { id: 'queen', stop: 'boss', name: 'Queen Jelly', enemies: [ENEMIES.queen], places: [890, 672, 1108] },
]
