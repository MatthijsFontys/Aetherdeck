import type { mapIcons } from '../art/map-icons'
import type { LookName } from '../battlefield/foes'
import type { CardDef, School, SpellId } from '../combat/cards'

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

/** `big` is for elites and mysteries, `small` for treasure and the merchant. */
export const RELIC_IDEAS: { status: Status; name: string; size: 'big' | 'small'; does: string; helps: string; open?: string }[] = [
  { status: 'idea', name: 'Prism', size: 'big', does: 'Every time you play another kind of magic than your last card, deal 3 damage to ALL enemies.', helps: 'decks that mix magic. You start switching on purpose' },
  { status: 'idea', name: 'Pure Crystal', size: 'big', does: 'The third card of the same magic each turn costs 2 less.', helps: 'decks with one kind of magic' },
  { status: 'idea', name: 'Phoenix Feather', size: 'big', does: 'When you apply Burn, the enemy takes its Burn damage right away.', helps: 'Fire. Every Fireball sets off the whole pile again', open: 'With Bottled Ember and Spark you set off the Burn three times a turn, and it grows every time. A great combo, or far too strong?' },
  { status: 'idea', name: 'Moon Pendant', size: 'big', does: 'At the end of your turn, deal damage equal to half your block.', helps: 'Ward. Defending becomes your attack' },
  { status: 'idea', name: 'Bottled Ember', size: 'small', does: 'Your Storm cards that deal damage also apply 1 Burn.', helps: 'Fire and Storm together', open: 'Strong with Spark, which you can play three times a turn.' },
  { status: 'idea', name: 'Blood Ruby', size: 'small', does: 'Every time you pay health, gain 3 block.', helps: 'Arcane and Ward together. Paying health also protects you a little' },
  { status: 'idea', name: 'Bubble Wand', size: 'small', does: 'When an enemy breaks through your block, it takes 8 damage.', helps: 'Ward. Your bubble pops in its face' },
  { status: 'idea', name: 'Overflowing Chalice', size: 'small', does: 'Healing above full health becomes block.', helps: 'Ward. Healing is never wasted, and it works with Shatter' },
  { status: 'idea', name: 'Cracked Hourglass', size: 'small', does: 'Up to 2 unused mana goes to your next turn.', helps: 'expensive cards. Saving up becomes a choice, and it helps Supernova' },
  { status: 'idea', name: 'Storm Bell', size: 'small', does: 'Every fourth card you play in a turn deals 8 damage to ALL enemies.', helps: 'Storm, and Spark and Tailwind most of all' },
]

export const STOP_NOTES: { icon: keyof typeof mapIcons; name: string; verdict: 'Keep' | 'Not sure' | 'Dropped'; note: string }[] = [
  { icon: 'battle', name: 'Battle', verdict: 'Keep', note: 'Choose one of three cards, each from another kind of magic. Idea: the map shows which kinds.' },
  { icon: 'elite', name: 'Elite', verdict: 'Keep', note: 'Needs a huge reward, or nobody would take the risk. Idea: choose one of three big relics.' },
  { icon: 'treasure', name: 'Treasure', verdict: 'Keep', note: 'Always good, never a catch. Idea: a small relic or coins.' },
  { icon: 'mystery', name: 'Mystery', verdict: 'Keep', note: 'Two deals, and you see exactly what you get. Better than treasure, but with a downside. You can always walk away.' },
  { icon: 'boss', name: 'Boss', verdict: 'Keep', note: 'The end of the second map, and of the run.' },
  { icon: 'shop', name: 'Merchant', verdict: 'Not sure', note: 'Idea: sells cards and small relics for coins. Removing cards is not needed with a fixed deck of 12.' },
  { icon: 'rest', name: 'Campfire', verdict: 'Dropped', note: 'We do not want card upgrades, and healing is pointless.' },
]

export const DECIDED = [
  'The four builds are a good start for discussion. Not all of them have to end up in the game.',
  'A deck with one kind of magic and a deck that mixes them should both be able to win.',
  'There will be relics.',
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
  'Should every relic push your deck in a direction, or may some just make you stronger?',
  'Do you always choose a relic yourself? Idea: one of three big ones after an elite, one of two small ones from a treasure.',
  'May a relic have a downside? Idea: only the ones from a mystery.',
  'Which cards are too strong or too weak? Their numbers are a first guess.',
  'What else can a mystery cost? Ideas: less maximum health, a bad card in your deck, or all your coins.',
  'What makes the second map tougher: new enemies, stronger versions of the same ones, or bigger groups?',
]
