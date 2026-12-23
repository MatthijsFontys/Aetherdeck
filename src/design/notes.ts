import type { mapIcons } from '../art/map-icons'
import type { LookName } from '../battlefield/foes'
import type { CardDef, School, SpellId } from '../combat/cards'
import type { RelicId } from '../combat/relics'

// Everything on the design page that is not in the game itself. Change it here while we discuss.

export type Status = 'game' | 'idea' | 'dropped'

/** What a kind of magic wants to do. */
export const BUILDS: Record<School, { title: string; plan: string }> = {
  fire: { title: 'Fire', plan: 'Stack Burn on the enemy, then cash it in.' },
  storm: { title: 'Storm', plan: 'Play many cheap cards in one turn.' },
  ward: { title: 'Ward', plan: 'Block and heal, then turn that into an attack.' },
  arcane: { title: 'Arcane', plan: 'Pay with your own health for cards and mana, like a warlock, and then land one huge finisher.' },
}

interface Note {
  why: string
  /** Names of cards it is strong with. */
  goodWith: string[]
  /** Something we still have to decide. */
  open?: string
}

/** Notes on the cards in the game. Their numbers and texts come from combat/cards.ts. */
export const GAME_CARDS: Record<SpellId, Note> = {
  fireball: { why: 'The basic attack, with a bit of Burn to start the fire build.', goodWith: ['Combust', 'Stoke'] },
  lightning: { why: 'The answer to groups of enemies.', goodWith: ['Thunderstorm'], open: 'Against one enemy it does less than Fireball for the same mana, so it depends on how often you meet the mushrooms.' },
  shield: { why: 'The basic defence.', goodWith: ['Shatter'] },
  arcane: { why: 'A big hit that replaces itself.', goodWith: ['Focus', 'Dark Bargain'] },
  kindle: { why: 'Weak right now, strong if the fight lasts: 4 Burn deals 10 damage in total, and block does not stop it.', goodWith: ['Combust'] },
  combust: { why: 'The payoff of the fire build. Useless without Burn, huge with it.', goodWith: ['Kindle', 'Fireball'], open: 'For now it uses up the Burn. Is it still worth 2 mana?' },
  spark: { why: 'Something to do with every bit of mana you have left. Every time you play it counts for Thunderstorm and sets off Static Charge.', goodWith: ['Thunderstorm', 'Static Charge'] },
  thunderstorm: { why: 'Rewards playing a lot of cards first and saving this one for last.', goodWith: ['Spark', 'Focus'], open: 'For now it hits the enemy you aim at and counts itself.' },
  shatter: { why: 'Makes blocking exciting: the bigger your bubble, the bigger the bang.', goodWith: ['Mystic Bubble'], open: 'For now it uses up your block, so you choose between safe and strong.' },
  focus: { why: 'A calm turn now for a huge turn later.', goodWith: ['Supernova', 'Arcane Blast'] },
  stoke: { why: 'Turns a small fire into a big one.', goodWith: ['Kindle', 'Combust'], open: 'Maybe too strong: Kindle and then Stoke makes 8 Burn, which deals 36 damage if the fight lasts.' },
  flameWave: { why: 'Lets a Fire deck handle groups too.', goodWith: ['Stoke', 'Lightning Bolt'] },
  tailwind: { why: 'Keeps a turn with many cards going. Useful in every deck.', goodWith: ['Spark', 'Thunderstorm'] },
  staticCharge: { why: 'Play it first, then empty your hand. Works with cards of every kind.', goodWith: ['Spark', 'Dark Bargain'], open: 'For now every zap hits the enemy you aim at.' },
  healingRain: { why: 'Lets you survive a long fight, and wins back what Arcane costs you.', goodWith: ['Radiance', 'Dark Bargain'] },
  moonwell: { why: 'A safe turn that feeds both Ward attacks.', goodWith: ['Shatter', 'Radiance'] },
  radiance: { why: 'Does for healing what Shatter does for block.', goodWith: ['Healing Rain', 'Soul Drain'], open: 'For now healing also counts when you are at full health.' },
  darkBargain: { why: 'The warlock classic: pay with health instead of mana.', goodWith: ['Vengeance', 'Healing Rain'], open: 'For now paying health can kill you.' },
  shadowPact: { why: 'Mana right now, for the turn that decides the fight.', goodWith: ['Supernova', 'Vengeance'] },
  supernova: { why: 'The finisher. Paying health makes it cheaper, and Focus and Shadow Pact give you the rest of the mana.', goodWith: ['Focus', 'Shadow Pact', 'Dark Bargain'], open: 'Against a group most of the damage is wasted. Is that weakness enough to keep it at 80?' },
  soulDrain: { why: 'Wins back the health you paid.', goodWith: ['Radiance', 'Dark Bargain'] },
  vengeance: { why: 'The lower your health, the harder it hits. Exciting, because you are almost dead.', goodWith: ['Dark Bargain'] },
}

export interface CardIdea extends Note, Pick<CardDef, 'school' | 'name' | 'cost' | 'text'> {
  status: 'idea' | 'dropped'
}

/** Cards we are only talking about. */
export const CARD_IDEAS: CardIdea[] = []

export const ENEMY_NOTES: { status: Status; name: string; pictures: LookName[]; does: string; tests: string }[] = [
  { status: 'game', name: 'Cloud Jelly', pictures: ['jellyfish'], does: 'Puffs up every third turn and hits harder after that.', tests: 'Are you quick enough?' },
  { status: 'game', name: 'Mushroom Group', pictures: ['mushroomRed', 'mushroomBlue', 'mushroomGold'], does: 'Red attacks, Blue hides behind block, Gold gets stronger.', tests: 'Can you hit more than one enemy?' },
  { status: 'game', name: 'Mossy Golem', pictures: ['golem'], does: 'The elite. Hides behind a lot of block, then slams hard.', tests: 'Can you get past block, for example with Burn?' },
  { status: 'game', name: 'Queen Jelly', pictures: ['queen'], does: 'The boss. Calls in two little jellies, who leave when she is beaten.', tests: 'Everything at once.' },
]

/** Notes on the relics in the game. Their names and texts come from combat/relics.ts. */
export const GAME_RELICS: Record<RelicId, { helps: string; open?: string }> = {
  prism: { helps: 'decks that mix magic. You start switching on purpose', open: 'For now your last card also counts when you played it last turn.' },
  pureCrystal: { helps: 'decks with one kind of magic', open: 'For now only the third card, not the sixth.' },
  phoenixFeather: { helps: 'Fire. Every Fireball sets off the whole pile again', open: 'With Bottled Ember and Spark you set off the Burn three times a turn, and it grows every time. A great combo, or far too strong? For now Stoke does not set it off.' },
  moonPendant: { helps: 'Ward. Defending becomes your attack', open: 'For now it hits the enemy you aim at.' },
  bottledEmber: { helps: 'Fire and Storm together', open: 'Strong with Spark, which you can play three times a turn.' },
  bloodRuby: { helps: 'Arcane and Ward together. Paying health also protects you a little' },
  bubbleWand: { helps: 'Ward. Your bubble pops in its face' },
  overflowingChalice: { helps: 'Ward. Healing is never wasted, and it works with Shatter' },
  crackedHourglass: { helps: 'expensive cards. Saving up becomes a choice, and it helps Supernova' },
  stormBell: { helps: 'Storm, and Spark and Tailwind most of all' },
}

/** Relics we are only talking about. */
export const RELIC_IDEAS: { status: 'idea' | 'dropped'; name: string; size: 'big' | 'small'; text: string; helps: string; open?: string }[] = []

export const STOP_NOTES: { icon: keyof typeof mapIcons; name: string; verdict: 'Keep' | 'Not sure' | 'Dropped'; note: string }[] = [
  { icon: 'battle', name: 'Battle', verdict: 'Keep', note: 'Choose one of three cards, each from another kind of magic. Idea: the map shows which kinds.' },
  { icon: 'elite', name: 'Elite', verdict: 'Keep', note: 'A huge reward for the risk: choose one of three big relics, and then a card.' },
  { icon: 'treasure', name: 'Treasure', verdict: 'Keep', note: 'A room with a chest. Always good, never a catch: choose one of two small relics, and get some coins.' },
  { icon: 'mystery', name: 'Mystery', verdict: 'Keep', note: 'A room where you get two of four deals, and you see exactly what you get. A big relic, but the boss gets 50 more health. A big relic for one of your small ones. 60 coins, but 15 less health at the start of your next fight. Two small relics for 10 maximum health. You can always walk away.' },
  { icon: 'boss', name: 'Boss', verdict: 'Keep', note: 'The end of the second map, and of the run.' },
  { icon: 'shop', name: 'Merchant', verdict: 'Keep', note: 'A shop you walk into. Sells three cards (20 to 30 coins) and up to three small relics (50 to 60). Stronger things cost more. He never sells something you could not have saved up for, so early in a run he has fewer relics, or none. A new card replaces an old one, so removing cards is not needed.' },
  { icon: 'rest', name: 'Campfire', verdict: 'Dropped', note: 'We do not want card upgrades, and healing is pointless.' },
]

export const DECIDED = [
  'The four builds are a good start for discussion. Not all of them have to end up in the game.',
  'A deck with one kind of magic and a deck that mixes them should both be able to win.',
  'You keep a relic for the whole run, and always choose it yourself: one of three big ones after an elite, one of two small ones from a treasure.',
  'No card upgrades, so no campfire.',
  'Masteries change your starting deck, but also the rest of the run, such as better odds for certain relics and a coin discount on one kind of magic.',
  'All masteries are available from the first run.',
  'To try out: your deck always has 12 cards. A new card replaces an old one, or you skip it.',
  'To try out: a run is two maps, both in the meadow. The first ends with a choice of relics, the second with the meadow boss.',
  'The enemies on the second map are tougher.',
  'Ward also heals. Arcane gets warlock-like cards that cost health, and a huge finisher.',
  'Supernova costs 10 mana, 1 less for every 5 health you lost this turn. It stays in your hand until you play it.',
  'A mystery can cost different things. A tougher boss is one of them.',
]

export const QUESTIONS = [
  'May a relic have a downside? Idea: only the ones from a mystery.',
  'Which cards are too strong or too weak? Their numbers are a first guess.',
  'Are the four deals of the mystery good? Other ideas for a cost: a bad card in your deck, or all your coins.',
  'What makes the second map tougher: new enemies, stronger versions of the same ones, or bigger groups?',
]
