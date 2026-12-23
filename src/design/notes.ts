import type { mapIcons } from '../art/map-icons'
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
  lightning: { why: 'The answer to groups of enemies.', goodWith: ['Thunderstorm'], open: 'Against one enemy it does less than Fireball for the same mana, and so far every fight has one enemy.' },
  shield: { why: 'The basic defence.', goodWith: ['Shatter'], open: 'The new picture is only on this page. The game still shows the old shield.' },
  arcane: { why: 'A big hit that replaces itself.', goodWith: ['Focus', 'Dark Bargain'] },
}

export interface CardIdea extends Note, Pick<CardDef, 'school' | 'name' | 'cost' | 'text'> {
  status: 'idea' | 'dropped'
}

/** Costs and numbers are a first guess. */
export const CARD_IDEAS: CardIdea[] = [
  { status: 'idea', school: 'fire', name: 'Kindle', cost: 1, text: 'Apply {4 Burn}.', why: 'Weak right now, strong if the fight lasts: 4 Burn deals 10 damage in total, and block does not stop it.', goodWith: ['Combust'] },
  { status: 'idea', school: 'fire', name: 'Combust', cost: 2, text: 'Deal damage equal to {3×} the enemy’s {Burn}.', why: 'The payoff of the fire build. Useless without Burn, huge with it.', goodWith: ['Kindle', 'Fireball'], open: 'Does it use up the Burn? If not, playing it twice may be too strong.' },
  { status: 'idea', school: 'storm', name: 'Spark', cost: 0, text: 'Deal {3} damage.', why: 'Free, so it always fits in your turn and counts for Thunderstorm.', goodWith: ['Thunderstorm'] },
  { status: 'idea', school: 'storm', name: 'Thunderstorm', cost: 2, text: 'Deal {3} damage for every card you played this turn.', why: 'Rewards playing a lot of cards first and saving this one for last.', goodWith: ['Spark', 'Focus'], open: 'Does it hit one enemy or all of them, and does it count itself?' },
  { status: 'idea', school: 'ward', name: 'Shatter', cost: 1, text: 'Deal damage equal to your {block}.', why: 'Makes blocking exciting: the bigger your bubble, the bigger the bang.', goodWith: ['Mystic Bubble'], open: 'Do you keep the block, or does it shatter with the bubble? I would let it go away.' },
  { status: 'idea', school: 'arcane', name: 'Focus', cost: 1, text: 'Next turn, gain {2} extra mana.', why: 'A calm turn now for a huge turn later.', goodWith: ['Supernova', 'Arcane Blast'] },
  { status: 'idea', school: 'fire', name: 'Stoke', cost: 1, text: '{Double} the enemy’s {Burn}.', why: 'Turns a small fire into a big one.', goodWith: ['Kindle', 'Combust'], open: 'Maybe too strong: Kindle and then Stoke makes 8 Burn, which deals 36 damage if the fight lasts.' },
  { status: 'idea', school: 'fire', name: 'Flame Wave', cost: 2, text: 'Deal {5} damage and apply {2 Burn} to ALL enemies.', why: 'Lets a Fire deck handle groups too.', goodWith: ['Stoke', 'Lightning Bolt'] },
  { status: 'idea', school: 'storm', name: 'Tailwind', cost: 1, text: 'Draw {2} cards.', why: 'Keeps a turn with many cards going. Useful in every deck.', goodWith: ['Spark', 'Thunderstorm'] },
  { status: 'idea', school: 'storm', name: 'Static Charge', cost: 1, text: 'This turn, every card you play also deals {2} damage.', why: 'Play it first, then empty your hand. Works with cards of every kind.', goodWith: ['Spark', 'Dark Bargain'], open: 'Does the damage hit one enemy, a random one, or all of them?' },
  { status: 'idea', school: 'ward', name: 'Healing Rain', cost: 1, text: 'Heal {7} health.', why: 'Lets you survive a long fight, and wins back what Arcane costs you.', goodWith: ['Radiance', 'Dark Bargain'] },
  { status: 'idea', school: 'ward', name: 'Moonwell', cost: 2, text: 'Gain {8} block. Heal {5} health.', why: 'A safe turn that feeds both Ward attacks.', goodWith: ['Shatter', 'Radiance'] },
  { status: 'idea', school: 'ward', name: 'Radiance', cost: 1, text: 'Deal damage equal to what you {healed} this turn.', why: 'Does for healing what Shatter does for block.', goodWith: ['Healing Rain', 'Soul Drain'], open: 'Does healing count when you are already at full health?' },
  { status: 'idea', school: 'arcane', name: 'Dark Bargain', cost: 0, text: 'Lose {5} health. Draw {2} cards.', why: 'The warlock classic: pay with health instead of mana.', goodWith: ['Vengeance', 'Healing Rain'], open: 'Can you lose the fight by paying health, or do you always keep 1?' },
  { status: 'idea', school: 'arcane', name: 'Shadow Pact', cost: 0, text: 'Lose {6} health. Gain {2} mana.', why: 'Mana right now, for the turn that decides the fight.', goodWith: ['Supernova', 'Vengeance'] },
  { status: 'idea', school: 'arcane', name: 'Supernova', cost: 10, text: '{Stays in your hand.} Deal {80} damage.', why: 'The finisher. You get 3 mana per turn, so you have to work towards it with Focus and Shadow Pact.', goodWith: ['Focus', 'Shadow Pact', 'Dark Bargain'] },
  { status: 'idea', school: 'arcane', name: 'Soul Drain', cost: 2, text: 'Deal {8} damage. Heal the damage {dealt}.', why: 'Wins back the health you paid.', goodWith: ['Radiance', 'Dark Bargain'] },
  { status: 'idea', school: 'arcane', name: 'Vengeance', cost: 2, text: 'Deal damage equal to {half} your missing health.', why: 'The lower your health, the harder it hits. Exciting, because you are almost dead.', goodWith: ['Dark Bargain'] },
]

export const ENEMY_NOTES: { status: Status; name: string; picture?: 'jelly' | 'queen'; does: string; tests: string }[] = [
  { status: 'game', name: 'Cloud Jelly', picture: 'jelly', does: 'Puffs up every third turn and hits harder after that.', tests: 'Are you quick enough?' },
  { status: 'idea', name: 'Mushroom group', does: 'Three small enemies at once.', tests: 'Can you hit more than one enemy?' },
  { status: 'idea', name: 'Mossy golem', does: 'Hides behind a lot of block.', tests: 'Can you get past block, for example with Burn?' },
  { status: 'idea', name: 'Queen Jelly', picture: 'queen', does: 'The boss. Calls in small jellies.', tests: 'Everything at once.' },
]

/** `big` is for elites and mysteries, `small` for treasure and the merchant. */
export const RELIC_IDEAS: { status: Status; name: string; size: 'big' | 'small'; does: string; helps: string }[] = [
  { status: 'idea', name: 'Prism', size: 'big', does: 'The first time each turn that you play two kinds of magic, draw 1 card.', helps: 'Decks that mix magic' },
  { status: 'idea', name: 'Pure crystal', size: 'big', does: 'The third card of the same magic each turn costs 0.', helps: 'Decks with one kind of magic' },
  { status: 'idea', name: 'Bottled ember', size: 'small', does: 'Your Storm cards also apply 1 Burn.', helps: 'Fire and Storm together' },
  { status: 'idea', name: 'Bubble wand', size: 'small', does: 'Start every fight with 6 block.', helps: 'Every deck, Ward most of all' },
]

export const STOP_NOTES: { icon: keyof typeof mapIcons; name: string; verdict: 'Keep' | 'Not sure' | 'Dropped'; note: string }[] = [
  { icon: 'battle', name: 'Battle', verdict: 'Keep', note: 'Win a card. Idea: the map shows which magic it will be.' },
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
  'Supernova costs 10 mana and stays in your hand until you play it.',
  'A mystery can cost different things. A tougher boss is one of them.',
]

export const QUESTIONS = [
  'Which of these cards do we keep?',
  'What else can a mystery cost? Ideas: less maximum health, a bad card in your deck, or all your coins.',
  'What makes the second map tougher: new enemies, stronger versions of the same ones, or bigger groups?',
]
