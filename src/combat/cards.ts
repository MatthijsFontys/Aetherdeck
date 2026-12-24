import type { MasteryName } from '../masteries'

export type SpellId =
  | 'fireball' | 'kindle' | 'combust' | 'stoke' | 'flameWave' | 'cinder'
  | 'lightning' | 'spark' | 'thunderstorm' | 'tailwind' | 'staticCharge'
  | 'shield' | 'shatter' | 'healingRain' | 'moonwell' | 'radiance'
  | 'arcane' | 'focus' | 'darkBargain' | 'shadowPact' | 'supernova' | 'soulDrain' | 'vengeance'

/** The kind of magic. Decides the colours of the card. */
export type School = 'fire' | 'ward' | 'storm' | 'arcane'

/** What cards with a changing amount of damage look at. */
export interface Situation {
  /** Burn on the target. */
  burn: number
  /** Your own block. */
  block: number
  /** Health you lost this fight, in any way. */
  lost: number
  /** Health you healed this turn. Also counts when you were already at full health. With Blood Shield, health you paid counts too. */
  healed: number
  /** How often Radiance already shone this turn. */
  radiances: number
  /** Cards you played this turn, this one included. */
  played: number
}

/** What a card does. The effects happen in the order they are listed here. */
export interface CardDef {
  id: SpellId
  school: School
  name: string
  cost: number
  /** Costs 1 less every time you lose this much health in one turn. */
  discountPer?: number
  target: 'enemy' | 'all' | 'self'
  /** Health you pay. Block does not help, and it can kill you. */
  pay?: number
  mana?: number
  /** Extra mana at the start of your next turn. */
  nextMana?: number
  block?: number
  heal?: number
  damage?: number | ((now: Situation) => number)
  /** Heals you for the damage that gets through. */
  drain?: boolean
  /** The damage uses this up. Of your block only half. */
  uses?: 'burn' | 'block'
  burn?: number
  doubleBurn?: boolean
  /** This turn, every next card also deals this much damage. */
  charge?: number
  draw?: number
  /** Comes back to your hand after you play it, and costs 1 more until your next turn. */
  returns?: boolean
  /** Counts as this many cards, for everything that counts cards. */
  counts?: number
  /** Only in the game with this mastery. */
  onlyWith?: MasteryName
  /** Only in the way. */
  unplayable?: boolean
  /** Stays in your hand at the end of your turn. */
  stays?: boolean
  /** {braces} are highlighted on the card. */
  text: string
}

export const CARDS: Record<SpellId, CardDef> = {
  fireball: { id: 'fireball', school: 'fire', name: 'Fireball', cost: 1, target: 'enemy', damage: 7, burn: 2, text: 'Deal {7} damage. Apply {2 Burn}.' },
  kindle: { id: 'kindle', school: 'fire', name: 'Kindle', cost: 1, target: 'enemy', burn: 4, text: 'Apply {4 Burn}.' },
  combust: { id: 'combust', school: 'fire', name: 'Combust', cost: 2, target: 'enemy', damage: ({ burn }) => 3 * burn, uses: 'burn', text: 'Use up all {Burn}. Deal {3×} that much damage.' },
  stoke: { id: 'stoke', school: 'fire', name: 'Stoke', cost: 2, target: 'enemy', doubleBurn: true, text: '{Double} the enemy’s {Burn}.' },
  flameWave: { id: 'flameWave', school: 'fire', name: 'Flame Wave', cost: 2, target: 'all', damage: 5, burn: 4, text: 'Deal {5} damage and apply {4 Burn} to ALL enemies.' },
  cinder: { id: 'cinder', school: 'fire', name: 'Cinder', cost: 0, target: 'enemy', burn: 2, counts: 2, onlyWith: 'Firestorm', text: 'Apply {2 Burn}. Counts as {2 cards}.' },

  lightning: { id: 'lightning', school: 'storm', name: 'Lightning Bolt', cost: 1, target: 'all', damage: 5, text: 'Deal {5} damage to ALL enemies.' },
  spark: { id: 'spark', school: 'storm', name: 'Spark', cost: 0, target: 'enemy', damage: 3, returns: true, text: 'Deal {3} damage. {Returns to your hand} and costs {1} more this turn.' },
  thunderstorm: { id: 'thunderstorm', school: 'storm', name: 'Thunderstorm', cost: 2, target: 'enemy', damage: ({ played }) => 3 * played, text: 'Deal {3} damage for every card you played this turn.' },
  tailwind: { id: 'tailwind', school: 'storm', name: 'Tailwind', cost: 1, target: 'self', draw: 2, text: 'Draw {2} cards.' },
  staticCharge: { id: 'staticCharge', school: 'storm', name: 'Static Charge', cost: 1, target: 'self', charge: 2, text: 'This turn, every next card also deals {2} damage.' },

  shield: { id: 'shield', school: 'ward', name: 'Mystic Bubble', cost: 1, target: 'self', block: 6, text: 'Gain {6} block.' },
  shatter: { id: 'shatter', school: 'ward', name: 'Shatter', cost: 2, target: 'enemy', damage: ({ block }) => 2 * block, uses: 'block', text: 'Deal {2×} your {block}. Then lose half of it.' },
  healingRain: { id: 'healingRain', school: 'ward', name: 'Healing Rain', cost: 1, target: 'self', heal: 7, text: 'Heal {7} health.' },
  moonwell: { id: 'moonwell', school: 'ward', name: 'Moonwell', cost: 2, target: 'self', block: 8, heal: 5, text: 'Gain {8} block. Heal {5} health.' },
  radiance: { id: 'radiance', school: 'ward', name: 'Radiance', cost: 1, target: 'enemy', damage: ({ healed, radiances }) => healed * (radiances + 1), text: 'Deal your {healing} this turn as damage. The next one deals {2×}, then {3×}.' },

  arcane: { id: 'arcane', school: 'arcane', name: 'Arcane Blast', cost: 2, target: 'enemy', damage: 12, draw: 1, text: 'Deal {12} damage. Draw {1} card.' },
  focus: { id: 'focus', school: 'arcane', name: 'Focus', cost: 1, target: 'self', nextMana: 2, text: 'Next turn, gain {2} extra mana.' },
  darkBargain: { id: 'darkBargain', school: 'arcane', name: 'Dark Bargain', cost: 0, target: 'self', pay: 5, draw: 2, text: 'Lose {5} health. Draw {2} cards.' },
  shadowPact: { id: 'shadowPact', school: 'arcane', name: 'Shadow Pact', cost: 0, target: 'self', pay: 6, mana: 2, text: 'Lose {6} health. Gain {2} mana.' },
  soulDrain: { id: 'soulDrain', school: 'arcane', name: 'Soul Drain', cost: 2, target: 'enemy', damage: 8, drain: true, text: 'Deal {8} damage. Heal the damage {dealt}.' },
  vengeance: { id: 'vengeance', school: 'arcane', name: 'Vengeance', cost: 3, target: 'enemy', damage: ({ lost }) => lost, text: 'Deal all the health you {lost} this fight.' },
  supernova: { id: 'supernova', school: 'arcane', name: 'Supernova', cost: 10, discountPer: 5, target: 'enemy', damage: 80, stays: true, text: '{Stays in hand.} Costs {1} less per {5} health lost this turn. Deal {80} damage.' },
}

/**
 * Not one of your cards: the Spore Mushroom puts it in your draw pile, for one fight.
 * It is not a spell either, but you cannot play it, so nothing ever looks for its spell.
 */
export const SPORE: CardDef = { id: 'spore' as SpellId, school: 'arcane', name: 'Spore', cost: 0, target: 'self', unplayable: true, text: 'Cannot be played. This fight only.' }

export const STARTER_DECK: SpellId[] = [
  'fireball', 'fireball', 'fireball', 'fireball',
  'shield', 'shield', 'shield', 'shield',
  'lightning', 'lightning',
  'arcane', 'arcane',
]
