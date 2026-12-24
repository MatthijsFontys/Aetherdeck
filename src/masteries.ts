import { CARDS, STARTER_DECK, type School, type SpellId } from './combat/cards'

export type MasteryName =
  | 'First Flame' | 'Fire Collector' | 'Warm Welcome' | 'Jumping Flames' | 'Hot Start'
  | 'First Spark' | 'Storm Collector' | 'Head Start' | 'Light Work' | 'Double Strike'
  | 'First Rain' | 'Ward Collector' | 'Well Prepared' | 'Thick Bubbles' | 'Soft Landing'
  | 'First Bargain' | 'Arcane Collector' | 'Patient Mind' | 'Desperate Power' | 'Worth the Pain'
  | 'Boiling Point' | 'Firestorm' | 'Thunder Echo' | 'Overcharge' | 'Static Shield'
  | 'Unbreakable' | 'Blood Shield' | 'Stargazer' | 'Burning Blood' | 'Smoke Screen'

/** What they do in a fight is in combat.ts, at every `this.has(...)`. Run.ts does the rest. */
export interface Mastery {
  name: MasteryName
  text: string
  /** The damage, block, Burn, mana, cards or coins in the text. */
  amount?: number
  /** Changes one card of your starting deck. */
  start?: { card: SpellId; insteadOf: SpellId }
  /** You find more cards of this magic. */
  collects?: School
}

/** Unlocks by itself, as soon as you have enough small masteries in its branches. */
export interface BigMastery extends Mastery {
  needs: Partial<Record<School, number>>
  /** All your cards of one kind of magic become another card, also the ones you find later. */
  turns?: { school: School; into: SpellId }
}

export type Points = Record<School, number>

/** For the small masteries. Exactly what a big one needs, and the big one itself is your fifth point. */
export const SMALL_POINTS = 4
export const MAX_POINTS = SMALL_POINTS + 1

/** Five in every branch. You take them in any order. */
export const MASTERIES: Record<School, Mastery[]> = {
  fire: [
    { name: 'First Flame', text: 'Start with a Kindle instead of a Mystic Bubble.', start: { card: 'kindle', insteadOf: 'shield' } },
    { name: 'Fire Collector', text: 'After a fight you can choose from one card more, and it is always Fire. Fire cards also cost 10 coins less at the merchant.', amount: 10, collects: 'fire' },
    { name: 'Warm Welcome', text: 'Every enemy starts the fight with 2 Burn.', amount: 2 },
    { name: 'Jumping Flames', text: 'When an enemy with Burn is beaten, its Burn jumps to another enemy.' },
    { name: 'Hot Start', text: 'Your first Fire card in every fight is free. If it already was, it applies double Burn.' },
  ],
  storm: [
    { name: 'First Spark', text: 'Start with a Spark instead of a Mystic Bubble.', start: { card: 'spark', insteadOf: 'shield' } },
    { name: 'Storm Collector', text: 'After a fight you can choose from one card more, and it is always Storm. Storm cards also cost 10 coins less at the merchant.', amount: 10, collects: 'storm' },
    { name: 'Head Start', text: 'Draw 2 more cards on your first turn.', amount: 2 },
    { name: 'Light Work', text: 'Cards that cost 0 deal 2 more damage.', amount: 2 },
    { name: 'Double Strike', text: 'Lightning Bolt hits twice when there is only one enemy.' },
  ],
  ward: [
    { name: 'First Rain', text: 'Start with a Healing Rain instead of a Fireball.', start: { card: 'healingRain', insteadOf: 'fireball' } },
    { name: 'Ward Collector', text: 'After a fight you can choose from one card more, and it is always Ward. Ward cards also cost 10 coins less at the merchant.', amount: 10, collects: 'ward' },
    { name: 'Well Prepared', text: 'Start every fight with 6 block.', amount: 6 },
    { name: 'Thick Bubbles', text: 'Your cards give 2 more block.', amount: 2 },
    { name: 'Soft Landing', text: 'The first time an enemy would hurt you in a fight, gain 8 block just before the hit.', amount: 8 },
  ],
  arcane: [
    { name: 'First Bargain', text: 'Start with a Dark Bargain instead of a Mystic Bubble.', start: { card: 'darkBargain', insteadOf: 'shield' } },
    { name: 'Arcane Collector', text: 'After a fight you can choose from one card more, and it is always Arcane. Arcane cards also cost 10 coins less at the merchant.', amount: 10, collects: 'arcane' },
    { name: 'Patient Mind', text: 'Start with a Focus instead of a Fireball. Your first Focus in every fight gives 1 more mana.', amount: 1, start: { card: 'focus', insteadOf: 'fireball' } },
    { name: 'Desperate Power', text: 'Below half health, your Arcane cards deal 8 more damage.', amount: 8 },
    { name: 'Worth the Pain', text: 'The first time you pay health in a turn, draw 1 card.', amount: 1 },
  ],
}

/** In the order in which they stand around the crystal, clockwise from the lower left. */
export const BIG_MASTERIES: BigMastery[] = [
  { name: 'Boiling Point', needs: { fire: 4 }, text: 'When an enemy reaches 15 Burn, it explodes. 45 damage to ALL enemies, and its Burn is gone.', amount: 45 },
  { name: 'Firestorm', needs: { fire: 2, storm: 2 }, text: 'All your Fire cards become Cinders.', turns: { school: 'fire', into: 'cinder' } },
  { name: 'Thunder Echo', needs: { storm: 4 }, text: 'The first card you play each turn is played twice.' },
  { name: 'Overcharge', needs: { storm: 2, arcane: 2 }, text: 'The first Arcane card you pay mana for each turn costs 1 less for every Storm card before it.', amount: 1 },
  { name: 'Static Shield', needs: { storm: 2, ward: 2 }, text: 'Every third card in a turn deals your block as damage to ALL enemies.' },
  { name: 'Unbreakable', needs: { ward: 4 }, text: 'You keep your block between turns.' },
  { name: 'Blood Shield', needs: { ward: 2, arcane: 2 }, text: 'Start with a Radiance instead of a Fireball. Health you pay counts as healing.', start: { card: 'radiance', insteadOf: 'fireball' } },
  { name: 'Stargazer', needs: { arcane: 4 }, text: 'Start with a Supernova instead of a Fireball. Every other Arcane card makes it cost 1 less, until you play it.', amount: 1, start: { card: 'supernova', insteadOf: 'fireball' } },
  { name: 'Burning Blood', needs: { fire: 2, arcane: 2 }, text: 'Health you pay also becomes Burn on the enemy.' },
  { name: 'Smoke Screen', needs: { fire: 2, ward: 2 }, text: 'When you apply Burn, gain half of it as block. Damage you block becomes Burn on the attacker.', amount: 0.5 },
]

const inBranch = (chosen: Mastery[], school: School) => chosen.filter((mastery) => MASTERIES[school].includes(mastery))

export const pointsOf = (chosen: Mastery[]): Points => {
  const count = (school: School) => inBranch(chosen, school).length
  return { fire: count('fire'), storm: count('storm'), ward: count('ward'), arcane: count('arcane') }
}

export const canTakeMore = (chosen: Mastery[]) => chosen.length < SMALL_POINTS

/** Gets you a big mastery, and keeps as much as possible of what you already chose. */
export function chooseFor({ needs }: BigMastery, chosen: Mastery[]) {
  return (Object.entries(needs) as [School, number][]).flatMap(([school, need]) => {
    const own = inBranch(chosen, school)
    return [...own, ...MASTERIES[school].filter((mastery) => !own.includes(mastery))].slice(0, need)
  })
}

/** What each branch still needs for a big mastery. Empty when you have it. */
export const missing = (points: Points, { needs }: BigMastery) =>
  (Object.entries(needs) as [School, number][]).map(([school, need]) => ({ school, count: need - points[school] })).filter(({ count }) => count > 0)

export const bigMasteryOf = (points: Points) => BIG_MASTERIES.find((big) => !missing(points, big).length)

const ALL = [...Object.values(MASTERIES).flat(), ...BIG_MASTERIES]
export const masteryOf = (name: MasteryName) => ALL.find((mastery) => mastery.name === name)!
export const amountOf = (name: MasteryName) => masteryOf(name).amount ?? 0

const STORE = 'masteries'

/** The small ones you chose on the mastery screen. */
export function savedMasteries(): Mastery[] {
  try {
    const names: string[] = JSON.parse(localStorage.getItem(STORE)!)
    const known = Object.values(MASTERIES).flat().filter(({ name }) => names.includes(name))
    // It used to be five small ones. The big one that you had stays.
    const big = bigMasteryOf(pointsOf(known))
    return big ? chooseFor(big, known) : known.slice(0, SMALL_POINTS)
  } catch {
    return []
  }
}

export const saveMasteries = (chosen: Mastery[]) => localStorage.setItem(STORE, JSON.stringify(chosen.map(({ name }) => name)))

/** Everything that works in your next run: the big one, if you have it, and then the small ones. */
export function masteriesToPlay(): MasteryName[] {
  const chosen = savedMasteries()
  const big = bigMasteryOf(pointsOf(chosen))
  return [...(big ? [big] : []), ...chosen].map(({ name }) => name)
}

/** The card that you really get, because Firestorm changes some. */
export function cardFor(id: SpellId, masteries: MasteryName[]): SpellId {
  const turns = BIG_MASTERIES.find(({ name }) => masteries.includes(name))?.turns
  return turns?.school === CARDS[id].school ? turns.into : id
}

export function startingDeck(masteries: MasteryName[]): SpellId[] {
  const deck = masteries.reduce((deck, name) => {
    const { start } = masteryOf(name)
    return start ? deck.with(deck.indexOf(start.insteadOf), start.card) : deck
  }, STARTER_DECK)
  return deck.map((id) => cardFor(id, masteries))
}
