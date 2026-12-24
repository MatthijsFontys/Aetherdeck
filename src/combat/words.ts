import { CARDS } from './cards'
import type { MasteryName } from '../masteries'
import type { RelicId } from './relics'

export interface Explanation {
  word: string
  text: string
}

type Has = (what: RelicId | MasteryName) => boolean

/** Words on cards, relics and masteries that a new player cannot know. In the order in which you see them. */
const WORDS: { find: RegExp; word: string; text: (has: Has) => string }[] = [
  {
    find: /\bBurn\b/,
    word: 'Burn',
    text: (has) => `An enemy loses this much health at the start of its turn. Then its Burn ${has('dragonHeart') ? 'grows' : 'drops'} by 1. Block does not help.`,
  },
  { find: /\bblock\b/, word: 'Block', text: (has) => `Stops damage from attacks. ${has('Unbreakable') ? 'You keep it between turns.' : 'What is left is gone at the start of your next turn.'}` },
  { find: /\bmana\b/, word: 'Mana', text: () => 'You pay for cards with it. You get 3 new mana every turn.' },
  { find: /Lose \d+ health|pays? health|health costs/i, word: 'Paying health', text: (has) => (has('Blood Shield') ? 'Your block pays first.' : 'Block does not help. If you pay your last health, you lose the fight.') },
  { find: /health you lost this fight/, word: 'Health you lost', text: () => 'Damage from enemies counts, and health you paid too. Healing does not take it away.' },
  { find: /what you healed/, word: 'Healed', text: () => 'Counts everything, even when you are already at full health.' },
  { find: /does it once more/, word: 'Once more', text: () => 'Your second Radiance in a turn deals it 2 times, your third 3 times.' },
  { find: /every card you played/, word: 'Cards you played', text: () => 'This card counts too.' },
  { find: /every next card/, word: 'Every next card', text: () => 'Also cards that deal no damage themselves.' },
  { find: /Stays in hand/, word: 'Stays in hand', text: () => 'You keep it when your turn ends, so you can save it for later.' },
]

const plain = (text: string) => text.replace(/[{}]/g, '')

/** What someone needs to know to understand this text: first the cards it names, then the words. The card you lose does not matter. */
export function explain(full: string, has: Has): Explanation[] {
  const text = full.replace(/ instead of an? [^.]+/, '')
  const cards = Object.values(CARDS).filter(({ name }) => text.includes(name))
  const all = [text, ...cards.map((card) => card.text)].map(plain).join(' ')
  return [
    ...cards.map((card) => ({ word: card.name, text: `Costs ${card.cost} mana. ${plain(card.text)}` })),
    ...WORDS.filter(({ find }) => find.test(all)).map(({ word, text }) => ({ word, text: text(has) })),
  ]
}
