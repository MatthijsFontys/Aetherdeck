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
    text: (has) => `Deals this much damage every turn, then ${has('dragonHeart') ? 'grows' : 'drops'} by 1. Ignores block.`,
  },
  { find: /\bblock\b/, word: 'Block', text: (has) => `Absorbs damage${has('Unbreakable') ? ', and stays.' : ' until your next turn.'}` },
  { find: /\bmana\b/, word: 'Mana', text: () => 'Pays for your cards. You get 3 every turn.' },
  { find: /Lose \d+ health|pays? health|health costs/i, word: 'Paying health', text: (has) => (has('Blood Shield') ? 'Your block pays first.' : 'Ignores block.') },
  { find: /health you lost this fight/, word: 'Health you lost', text: () => 'Damage you took and health you paid.' },
  { find: /what you healed/, word: 'Healed', text: () => 'Also counts at full health.' },
  { find: /does it once more/, word: 'Once more', text: () => 'The second Radiance deals it 2×, the third 3×.' },
  { find: /every card you played/, word: 'Cards you played', text: () => 'Including this one.' },
  { find: /every next card/, word: 'Every next card', text: () => 'Even cards without damage.' },
  { find: /Stays in hand/, word: 'Stays in hand', text: () => 'You keep it when your turn ends.' },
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
