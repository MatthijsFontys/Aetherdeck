export type Intent =
  | { kind: 'attack'; damage: number; hits: number }
  | { kind: 'puff'; block: number; strength: number }

export interface EnemyDef {
  id: string
  name: string
  hp: number
  /** What the player earns by winning. */
  coins: number
  /** Repeats in this order. Puffing up makes every next round hit harder. */
  pattern: Intent[]
}

export const ENEMIES = {
  jellyfish: {
    id: 'jellyfish',
    name: 'Cloud Jelly',
    hp: 60,
    coins: 25,
    pattern: [
      { kind: 'attack', damage: 8, hits: 1 },
      { kind: 'attack', damage: 4, hits: 3 },
      { kind: 'puff', block: 8, strength: 3 },
    ],
  },
} satisfies Record<string, EnemyDef>
