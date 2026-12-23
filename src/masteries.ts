import type { School, SpellId } from './combat/cards'

/** Examples for now: you can choose them, but they do nothing in the game yet. */
export interface Mastery {
  name: string
  text: string
  /** The card whose picture it shows. */
  picture: SpellId
}

/** Unlocks by itself, as soon as you have enough small masteries in its branches. */
export interface BigMastery extends Mastery {
  needs: Partial<Record<School, number>>
}

export type Points = Record<School, number>

/** Never enough for two big masteries at once. */
export const MAX_POINTS = 5
export const NO_POINTS: Points = { fire: 0, storm: 0, ward: 0, arcane: 0 }

/** Four in every branch. You take them in this order. */
export const MASTERIES: Record<School, Mastery[]> = {
  fire: [
    { name: 'First Flame', picture: 'kindle', text: 'Start with a Kindle instead of a Mystic Bubble.' },
    { name: 'Warm Welcome', picture: 'fireball', text: 'Every enemy starts the fight with 2 Burn.' },
    { name: 'Fire Sale', picture: 'flameWave', text: 'Fire cards cost 10 coins less at the merchant.' },
    { name: 'Hotter Flames', picture: 'stoke', text: 'Your cards apply 1 more Burn.' },
  ],
  storm: [
    { name: 'First Spark', picture: 'spark', text: 'Start with a Spark instead of a Mystic Bubble.' },
    { name: 'Head Start', picture: 'tailwind', text: 'Draw 2 more cards on your first turn.' },
    { name: 'Storm Sale', picture: 'lightning', text: 'Storm cards cost 10 coins less at the merchant.' },
    { name: 'High Voltage', picture: 'staticCharge', text: 'Your Storm cards deal 2 more damage.' },
  ],
  ward: [
    { name: 'First Rain', picture: 'healingRain', text: 'Start with a Healing Rain instead of a Fireball.' },
    { name: 'Well Prepared', picture: 'shield', text: 'Start every fight with 6 block.' },
    { name: 'Ward Sale', picture: 'radiance', text: 'Ward cards cost 10 coins less at the merchant.' },
    { name: 'Thick Bubbles', picture: 'moonwell', text: 'Your cards give 2 more block.' },
  ],
  arcane: [
    { name: 'First Bargain', picture: 'darkBargain', text: 'Start with a Dark Bargain instead of a Mystic Bubble.' },
    { name: 'Clear Mind', picture: 'focus', text: 'Start every fight with 1 extra mana.' },
    { name: 'Arcane Sale', picture: 'soulDrain', text: 'Arcane cards cost 10 coins less at the merchant.' },
    { name: 'Blood Magic', picture: 'shadowPact', text: 'Cards that cost health cost 2 less health.' },
  ],
}

/** In the order in which they stand around the crystal, clockwise from the lower left. */
export const BIG_MASTERIES: BigMastery[] = [
  { name: 'Eternal Flame', needs: { fire: 4 }, picture: 'combust', text: 'Burn no longer goes down.' },
  { name: 'Wildfire', needs: { fire: 2, storm: 2 }, picture: 'flameWave', text: 'Burn hits all enemies.' },
  { name: 'Thunder Echo', needs: { storm: 4 }, picture: 'thunderstorm', text: 'The first card you play each turn is played twice.' },
  { name: 'Overcharge', needs: { storm: 2, arcane: 2 }, picture: 'arcane', text: 'Your first Arcane card each turn costs 1 less for every Storm card you played before it.' },
  { name: 'Static Shield', needs: { storm: 2, ward: 2 }, picture: 'staticCharge', text: 'Every third card you play in a turn gives 4 block.' },
  { name: 'Unbreakable', needs: { ward: 4 }, picture: 'shatter', text: 'You keep your block between turns.' },
  { name: 'Blood Shield', needs: { ward: 2, arcane: 2 }, picture: 'shield', text: 'You can pay health costs with block.' },
  { name: 'Endless Mana', needs: { arcane: 4 }, picture: 'supernova', text: 'You keep the mana you do not use.' },
  { name: 'Burning Blood', needs: { fire: 2, arcane: 2 }, picture: 'vengeance', text: 'Health you pay also becomes Burn on the enemy.' },
  { name: 'Smoke Screen', needs: { fire: 2, ward: 2 }, picture: 'stoke', text: 'When Burn deals damage, you gain half of it as block.' },
]

export const spent = (points: Points) => Object.values(points).reduce((sum, n) => sum + n, 0)

/** What each branch still needs for a big mastery. Empty when you have it. */
export const missing = (points: Points, { needs }: BigMastery) =>
  (Object.entries(needs) as [School, number][]).map(([school, need]) => ({ school, count: need - points[school] })).filter(({ count }) => count > 0)

export const bigMasteryOf = (points: Points) => BIG_MASTERIES.find((big) => !missing(points, big).length)
