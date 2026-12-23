export type SpellId = 'fireball' | 'shield' | 'lightning' | 'arcane'

/** The kind of magic. Decides the colours of the card. */
export type School = 'fire' | 'ward' | 'storm' | 'arcane'

export interface CardDef {
  id: SpellId
  school: School
  name: string
  cost: number
  target: 'enemy' | 'all' | 'self'
  damage?: number
  block?: number
  burn?: number
  draw?: number
  /** {braces} are highlighted on the card. */
  text: string
}

export const CARDS: Record<SpellId, CardDef> = {
  fireball: { id: 'fireball', school: 'fire', name: 'Fireball', cost: 1, target: 'enemy', damage: 7, burn: 2, text: 'Deal {7} damage. Apply {2 Burn}.' },
  shield: { id: 'shield', school: 'ward', name: 'Mystic Bubble', cost: 1, target: 'self', block: 6, text: 'Gain {6} block.' },
  lightning: { id: 'lightning', school: 'storm', name: 'Lightning Bolt', cost: 1, target: 'all', damage: 5, text: 'Deal {5} damage to ALL enemies.' },
  arcane: { id: 'arcane', school: 'arcane', name: 'Arcane Blast', cost: 2, target: 'enemy', damage: 12, draw: 1, text: 'Deal {12} damage. Draw {1} card.' },
}

export const STARTER_DECK: SpellId[] = [
  'fireball', 'fireball', 'fireball', 'fireball',
  'shield', 'shield', 'shield', 'shield',
  'lightning', 'lightning',
  'arcane', 'arcane',
]
