import type { RelicId } from './combat/relics'

export type DealId = 'queen' | 'trade' | 'blood' | 'soul'

/** Something you can get at a mystery, with everything it costs. You see all of it before you choose. */
export interface Deal {
  id: DealId
  name: string
  /** The relics you get. */
  relics: RelicId[]
  coins: number
  /** The relic you give away. */
  give?: RelicId
  /** Extra health for the boss of this run. */
  bossHealth: number
  /** Health you miss at the start of your next fight only. */
  wound: number
  /** Maximum health you lose for the rest of the run. */
  maxHealth: number
}

const NOTHING = { relics: [], coins: 0, bossHealth: 0, wound: 0, maxHealth: 0 }

/** All deals you can get right now. `big`, `small` and `own` are in random order; big and small are relics you do not have. */
export function possibleDeals(big: RelicId[], small: RelicId[], own: RelicId[]): Deal[] {
  const deals: Deal[] = [{ ...NOTHING, id: 'blood', name: 'Blood money', coins: 60, wound: 15 }]
  if (big[0]) deals.push({ ...NOTHING, id: 'queen', name: 'Anger the queen', relics: [big[0]], bossHealth: 50 })
  // Another big relic than the one above, so two deals never offer the same.
  if (big[1] && own[0]) deals.push({ ...NOTHING, id: 'trade', name: 'A fair trade', relics: [big[1]], give: own[0] })
  if (small[1]) deals.push({ ...NOTHING, id: 'soul', name: 'A piece of your soul', relics: small.slice(0, 2), maxHealth: 10 })
  return deals
}
