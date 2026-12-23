import type { School, SpellId } from './combat/cards'

/** You can choose them, but they do nothing in the game yet. */
export interface Mastery {
  name: string
  text: string
  /** The card whose picture stands in for its own icon. */
  picture: SpellId
}

/** Unlocks by itself, as soon as you have enough small masteries in its branches. */
export interface BigMastery extends Mastery {
  needs: Partial<Record<School, number>>
}

export type Points = Record<School, number>

/** Never enough for two big masteries at once. */
export const MAX_POINTS = 5
/** You can never take a whole branch. The last point always goes somewhere else. */
export const MAX_IN_BRANCH = 4

/** Five in every branch. You take them in any order. */
export const MASTERIES: Record<School, Mastery[]> = {
  fire: [
    { name: 'First Flame', picture: 'kindle', text: 'Start with a Kindle instead of a Mystic Bubble.' },
    { name: 'Fire Collector', picture: 'combust', text: 'After a fight you can choose from one card more, and it is always Fire. Fire cards also cost 10 coins less at the merchant.' },
    { name: 'Warm Welcome', picture: 'fireball', text: 'Every enemy starts the fight with 2 Burn.' },
    { name: 'Jumping Flames', picture: 'flameWave', text: 'When an enemy with Burn is beaten, its Burn jumps to another enemy.' },
    { name: 'Hot Start', picture: 'stoke', text: 'Your first Fire card in every fight is free.' },
  ],
  storm: [
    { name: 'First Spark', picture: 'spark', text: 'Start with a Spark instead of a Mystic Bubble.' },
    { name: 'Storm Collector', picture: 'thunderstorm', text: 'After a fight you can choose from one card more, and it is always Storm. Storm cards also cost 10 coins less at the merchant.' },
    { name: 'Head Start', picture: 'tailwind', text: 'Draw 2 more cards on your first turn.' },
    { name: 'Light Work', picture: 'staticCharge', text: 'Cards that cost 0 deal 2 more damage.' },
    { name: 'Double Strike', picture: 'lightning', text: 'Lightning Bolt hits twice when there is only one enemy.' },
  ],
  ward: [
    { name: 'First Rain', picture: 'healingRain', text: 'Start with a Healing Rain instead of a Fireball.' },
    { name: 'Ward Collector', picture: 'radiance', text: 'After a fight you can choose from one card more, and it is always Ward. Ward cards also cost 10 coins less at the merchant.' },
    { name: 'Well Prepared', picture: 'shield', text: 'Start every fight with 6 block.' },
    { name: 'Thick Bubbles', picture: 'moonwell', text: 'Your cards give 2 more block.' },
    { name: 'Soft Landing', picture: 'shatter', text: 'The first time an enemy hurts you in a fight, gain 8 block.' },
  ],
  arcane: [
    { name: 'First Bargain', picture: 'darkBargain', text: 'Start with a Dark Bargain instead of a Mystic Bubble.' },
    { name: 'Arcane Collector', picture: 'soulDrain', text: 'After a fight you can choose from one card more, and it is always Arcane. Arcane cards also cost 10 coins less at the merchant.' },
    { name: 'Patient Mind', picture: 'focus', text: 'Start with a Focus instead of a Fireball. Your first Focus in every fight gives 1 more mana.' },
    { name: 'Desperate Power', picture: 'vengeance', text: 'Below half health, your Arcane cards deal 8 more damage.' },
    { name: 'Worth the Pain', picture: 'shadowPact', text: 'The first time you pay health in a turn, draw 1 card.' },
  ],
}

/** In the order in which they stand around the crystal, clockwise from the lower left. */
export const BIG_MASTERIES: BigMastery[] = [
  { name: 'Boiling Point', needs: { fire: 4 }, picture: 'combust', text: 'When an enemy reaches 15 Burn, it explodes. 30 damage to ALL enemies, and its Burn is gone.' },
  { name: 'Firestorm', needs: { fire: 2, storm: 2 }, picture: 'flameWave', text: 'Every third card in a turn applies 2 Burn to ALL enemies.' },
  { name: 'Thunder Echo', needs: { storm: 4 }, picture: 'thunderstorm', text: 'The first card you play each turn is played twice.' },
  { name: 'Overcharge', needs: { storm: 2, arcane: 2 }, picture: 'arcane', text: 'Your first Arcane card each turn costs 1 less for every Storm card you played before it.' },
  { name: 'Static Shield', needs: { storm: 2, ward: 2 }, picture: 'staticCharge', text: 'Every third card in a turn gives 4 block.' },
  { name: 'Unbreakable', needs: { ward: 4 }, picture: 'shatter', text: 'You keep your block between turns.' },
  { name: 'Blood Shield', needs: { ward: 2, arcane: 2 }, picture: 'shield', text: 'You can pay health costs with block.' },
  { name: 'Stargazer', needs: { arcane: 4 }, picture: 'supernova', text: 'Start with a Supernova instead of a Fireball. Every Arcane card you play makes Supernova cost 1 less, until the end of the fight.' },
  { name: 'Burning Blood', needs: { fire: 2, arcane: 2 }, picture: 'vengeance', text: 'Health you pay also becomes Burn on the enemy.' },
  { name: 'Smoke Screen', needs: { fire: 2, ward: 2 }, picture: 'stoke', text: 'When Burn deals damage, you gain half of it as block.' },
]

const inBranch = (chosen: Mastery[], school: School) => chosen.filter((mastery) => MASTERIES[school].includes(mastery))
const schoolOf = (mastery: Mastery) => (Object.keys(MASTERIES) as School[]).find((school) => MASTERIES[school].includes(mastery))!

export const pointsOf = (chosen: Mastery[]): Points => {
  const count = (school: School) => inBranch(chosen, school).length
  return { fire: count('fire'), storm: count('storm'), ward: count('ward'), arcane: count('arcane') }
}

export const canTake = (chosen: Mastery[], mastery: Mastery) => chosen.length < MAX_POINTS && inBranch(chosen, schoolOf(mastery)).length < MAX_IN_BRANCH

/** Gets you a big mastery, and keeps as much as possible of what you already chose. */
export function chooseFor({ needs }: BigMastery, chosen: Mastery[]) {
  const next = (Object.entries(needs) as [School, number][]).flatMap(([school, need]) => {
    const own = inBranch(chosen, school)
    return [...own, ...MASTERIES[school].filter((mastery) => !own.includes(mastery))].slice(0, need)
  })
  for (const mastery of chosen) if (!next.includes(mastery) && canTake(next, mastery)) next.push(mastery)
  return next
}

/** What each branch still needs for a big mastery. Empty when you have it. */
export const missing = (points: Points, { needs }: BigMastery) =>
  (Object.entries(needs) as [School, number][]).map(([school, need]) => ({ school, count: need - points[school] })).filter(({ count }) => count > 0)

export const bigMasteryOf = (points: Points) => BIG_MASTERIES.find((big) => !missing(points, big).length)
