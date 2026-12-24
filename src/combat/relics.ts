export type RelicId =
  | 'prism' | 'pureCrystal' | 'phoenixFeather' | 'moonPendant' | 'dragonHeart' | 'thunderbloom' | 'pearlHarp' | 'magiciansDeck' | 'voodooDoll'
  | 'bottledEmber' | 'bloodRuby' | 'bubbleWand' | 'turtleCharm' | 'crackedHourglass' | 'stormBell'

export interface RelicDef {
  id: RelicId
  name: string
  /** Big ones can carry a whole deck and come from elites. Small ones come from treasure. */
  size: 'big' | 'small'
  /** The damage, block, mana or Burn in the text. */
  amount: number
  text: string
}

/** What you keep for the whole run. What they do is in combat.ts, at every `this.has(...)`. */
export const RELICS: Record<RelicId, RelicDef> = {
  prism: { id: 'prism', name: 'Prism', size: 'big', amount: 3, text: 'Every time you play another kind of magic than your last card, deal 3 damage to ALL enemies.' },
  pureCrystal: { id: 'pureCrystal', name: 'Pure Crystal', size: 'big', amount: 2, text: 'The third card of the same magic each turn costs 2 less.' },
  phoenixFeather: { id: 'phoenixFeather', name: 'Phoenix Feather', size: 'big', amount: 1, text: 'When you apply Burn, the enemy takes its Burn damage right away.' },
  moonPendant: { id: 'moonPendant', name: 'Moon Pendant', size: 'big', amount: 0.5, text: 'At the end of your turn, deal damage equal to half your block.' },
  dragonHeart: { id: 'dragonHeart', name: 'Dragon Heart', size: 'big', amount: 1, text: 'Burn gets 1 stronger every turn, instead of 1 weaker.' },
  thunderbloom: { id: 'thunderbloom', name: 'Thunderbloom', size: 'big', amount: 1, text: 'Every third card you play in a turn gives 1 mana.' },
  pearlHarp: { id: 'pearlHarp', name: 'Pearl Harp', size: 'big', amount: 2, text: 'All your healing is doubled.' },
  magiciansDeck: { id: 'magiciansDeck', name: 'Magician’s Deck', size: 'big', amount: 4, text: 'Every extra card you draw in your turn deals 4 damage to a random enemy.' },
  voodooDoll: { id: 'voodooDoll', name: 'Voodoo Doll', size: 'big', amount: 2, text: 'When you pay health, your next attack deals twice that much extra damage.' },
  bottledEmber: { id: 'bottledEmber', name: 'Bottled Ember', size: 'small', amount: 1, text: 'Your Storm cards that deal damage also apply 1 Burn.' },
  bloodRuby: { id: 'bloodRuby', name: 'Blood Ruby', size: 'small', amount: 3, text: 'Every time you pay health, gain 3 block.' },
  bubbleWand: { id: 'bubbleWand', name: 'Bubble Wand', size: 'small', amount: 8, text: 'When an enemy breaks through your block, it takes 8 damage.' },
  turtleCharm: { id: 'turtleCharm', name: 'Turtle Charm', size: 'small', amount: 1, text: 'Healing above full health becomes block.' },
  crackedHourglass: { id: 'crackedHourglass', name: 'Cracked Hourglass', size: 'small', amount: 2, text: 'Up to 2 unused mana goes to your next turn.' },
  stormBell: { id: 'stormBell', name: 'Storm Bell', size: 'small', amount: 8, text: 'Every fourth card you play in a turn deals 8 damage to ALL enemies.' },
}
