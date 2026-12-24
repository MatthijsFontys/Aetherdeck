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
  shatter: { why: 'Makes blocking exciting: the bigger your bubble, the bigger the bang.', goodWith: ['Mystic Bubble'], open: 'Going to change, not built yet: 2 mana, deal 3 times your block, and lose only half of it. With a Mystic Bubble that is 18 damage for 3 mana.' },
  focus: { why: 'A calm turn now for a huge turn later.', goodWith: ['Supernova', 'Arcane Blast'] },
  stoke: { why: 'Turns a small fire into a big one.', goodWith: ['Kindle', 'Combust'], open: 'Maybe too strong: Kindle and then Stoke makes 8 Burn, which deals 36 damage if the fight lasts.' },
  flameWave: { why: 'Lets a Fire deck handle groups too.', goodWith: ['Stoke', 'Lightning Bolt'] },
  tailwind: { why: 'Keeps a turn with many cards going. Useful in every deck.', goodWith: ['Spark', 'Thunderstorm'] },
  staticCharge: { why: 'Play it first, then empty your hand. Works with cards of every kind.', goodWith: ['Spark', 'Dark Bargain'], open: 'For now every zap hits the enemy you aim at.' },
  healingRain: { why: 'Lets you survive a long fight, and wins back what Arcane costs you.', goodWith: ['Radiance', 'Dark Bargain'] },
  moonwell: { why: 'A safe turn that feeds both Ward attacks.', goodWith: ['Shatter', 'Radiance'] },
  radiance: { why: 'Does for healing what Shatter does for block.', goodWith: ['Healing Rain', 'Soul Drain'], open: 'Going to change, not built yet: every next Radiance in the same turn does it one more time. After one Healing Rain they deal 7, 14 and 21.' },
  darkBargain: { why: 'The warlock classic: pay with health instead of mana.', goodWith: ['Vengeance', 'Healing Rain'], open: 'For now paying health can kill you.' },
  shadowPact: { why: 'Mana right now, for the turn that decides the fight.', goodWith: ['Supernova', 'Vengeance'] },
  supernova: { why: 'The finisher. Paying health makes it cheaper, and Focus and Shadow Pact give you the rest of the mana.', goodWith: ['Focus', 'Shadow Pact', 'Dark Bargain'], open: 'Against a group most of the damage is wasted. Is that weakness enough to keep it at 80?' },
  soulDrain: { why: 'Wins back the health you paid.', goodWith: ['Radiance', 'Dark Bargain'] },
  vengeance: { why: 'The lower your health, the harder it hits. Exciting, because you are almost dead.', goodWith: ['Dark Bargain'], open: 'Going to change, not built yet: 3 mana, deal damage equal to all health you lost this fight. Healing no longer makes it weaker.' },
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
  { status: 'game', name: 'Bumblebees', pictures: ['bumblebee', 'bumblebee', 'bumblebee', 'bumblebee'], does: 'Four little ones with 10 health that sting together, and get angry every third turn.', tests: 'Can you hit all enemies at once?' },
  { status: 'game', name: 'Daisy and Rose', pictures: ['rose', 'daisy'], does: 'Daisy heals them both, Rose attacks. When Daisy is alone, she attacks too.', tests: 'Who do you beat first?' },
  { status: 'game', name: 'Meadow Slime', pictures: ['slime'], does: 'At half health it splits into two small slimes, who share the health, block and Burn it has left. Beat it with one card, and it does not split.', tests: 'When do you hit hard, and when do you wait?' },
  { status: 'game', name: 'Mole', pictures: ['mole'], does: 'Attacks, then digs underground for a turn. You cannot hit it there, but Burn still works.', tests: 'Can you use a turn to prepare?' },
  { status: 'game', name: 'Snail Knight', pictures: ['snail'], does: 'Its block stays between turns, so its shell keeps growing.', tests: 'Are you quick enough?' },
  { status: 'game', name: 'Greedy Magpie', pictures: ['magpie'], does: 'Steals 5 coins with every hit and flies away on the third turn. Beat it first and you get everything back, plus 20 coins.', tests: 'Do you go all in for the money?' },
  { status: 'game', name: 'Spore Mushroom', pictures: ['mushroomRed', 'mushroomBlue', 'mushroomPurple'], does: 'A second mushroom group, with a purple one instead of Gold. Every other turn it puts a Spore card in your deck for this fight. You cannot play it.', tests: 'Do you beat it first?' },
  { status: 'game', name: 'Frog Choir', pictures: ['frogBass', 'frogTenor', 'frogSoprano'], does: 'Three frogs. They hit for 4 each while all three sing, for 3 with two, and the last one only for 1.', tests: 'How quickly can you beat the first one?' },
  { status: 'game', name: 'Hungry Caterpillar', pictures: ['caterpillar', 'butterfly'], does: 'Eats for three turns, and then becomes a butterfly with 45 health that hits 5 damage three times. Burn stays on it.', tests: 'Beat it early, or use the quiet turns?' },
  { status: 'game', name: 'Dusty Chinchilla', pictures: ['chinchilla'], does: 'Starts with a dust bath. From then on, the first card that hits it each turn does nothing but blow away the dust. 42 health.', tests: 'Which card do you waste? Spark is perfect for it.' },
  { status: 'game', name: 'Acorn Squirrel', pictures: ['squirrel'], does: 'Collects four acorns, two at a time, and then throws them all for 6 damage each. Drops one every time you hit it for 10 or more.', tests: 'Keep hitting it, or block one huge throw?' },
  { status: 'game', name: 'Storm Falcon', pictures: ['falcon'], does: 'Marks one of your cards. Play that card this turn, and its dive only does 5 damage instead of 18. In the other turns it claws twice for 5. 56 health.', tests: 'Do you change your plan, or take the hit?' },
  { status: 'game', name: 'Axolotl', pictures: ['axolotl'], does: 'Grows back: at the end of your turn it heals half of the damage you did. 44 health.', tests: 'One big turn is better than many small ones.' },
  { status: 'game', name: 'Skunk', pictures: ['skunk'], does: 'You lose health from its stink every turn, and block does not help. The stink keeps getting worse: 2 more, then 3 more, with a hit of 10 in between. 54 health.', tests: 'A race against the smell.' },
  { status: 'game', name: 'Otter Alchemist', pictures: ['otter'], does: 'Throws another potion every turn: 12 damage, then 10 healing for itself, then a sleep potion (you draw 2 cards less), then a cleansing potion that first washes away all its Burn and all your block, and then hits for 8. 58 health.', tests: 'You know what is coming. Can you use your Burn and your block before they are washed away?' },
  { status: 'game', name: 'Crystal Stag', pictures: ['stag'], does: 'An elite with 105 health. Changes colour every turn: Fire, Storm, Ward, Arcane. Cards of the colour it has now only do 25% of their damage, and Burn counts as Fire. You always see the next colour.', tests: 'Can you plan around one bad turn in four? Mixed decks have it a little easier.' },
  { status: 'game', name: 'Old Oak', pictures: ['oak'], does: 'An elite with 105 health. Binds one of your cards with its roots every turn, but never the only one you can play. Hits 7 damage twice, and heals itself.', tests: 'Do you have a plan B?' },
  { status: 'game', name: 'Rusty Knight', pictures: ['knight'], does: 'An elite with 120 health. With its shield up it takes half damage. With its sword up it hits for 20, but takes double damage. That is also true for Burn and relics.', tests: 'Do you save your best cards for the right turn?' },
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
  turtleCharm: { helps: 'Ward. Healing is never wasted, and it works with Shatter' },
  crackedHourglass: { helps: 'expensive cards. Saving up becomes a choice, and it helps Supernova' },
  stormBell: { helps: 'Storm, and Spark and Tailwind most of all' },
}

/** Relics we are only talking about. */
export const RELIC_IDEAS: { status: 'idea' | 'dropped'; name: string; size: 'big' | 'small'; text: string; helps: string; open?: string }[] = [
  { status: 'idea', name: 'Dragon Heart', size: 'big', text: 'Burn gets 1 stronger every turn, instead of 1 weaker.', helps: 'Fire. One Kindle does 4, 5, 6, 7 damage instead of 4, 3, 2, 1', open: 'Looks: a red heart with dragon scales. With Boiling Point every burning enemy explodes sooner or later, even if you do nothing.' },
  { status: 'idea', name: 'Thunderbloom', size: 'big', text: 'Every third card you play in a turn gives 1 mana.', helps: 'Storm. Spark keeps coming back, so the mana keeps coming too', open: 'Looks: a golden flower with three petals and little lightning bolts in its heart. Same rhythm as Firestorm and Static Shield.' },
  { status: 'idea', name: 'Pearl Harp', size: 'big', text: 'All your healing is doubled.', helps: 'Ward decks that heal. Healing Rain and two Radiances deal 42 damage instead of 21', open: 'Looks: a light blue harp with pearls. Also works with Moonwell, Soul Drain and the Turtle Charm.' },
  { status: 'idea', name: 'Magician’s Deck', size: 'big', text: 'Every extra card you draw in your turn deals 4 damage to a random enemy.', helps: 'Arcane miracle turns: Dark Bargain becomes 8 damage and 2 cards for 0 mana', open: 'Looks: a purple deck of cards with a star. Also good with Tailwind, so Storm and Arcane together.' },
  { status: 'idea', name: 'Voodoo Doll', size: 'big', text: 'When you pay health, your next attack deals twice that much extra damage.', helps: 'Arcane Vengeance decks. After a Dark Bargain and a Shadow Pact your next attack deals 22 more', open: 'Looks: a cute straw doll with button eyes and purple thread. Counts from your last attack, also over turns, until the fight ends. The relic shows the number. Is twice too much?' },
]

/** What we think of the masteries. Their names and texts are in src/masteries.ts. */
export const MASTERY_NOTES: Record<string, { why: string; open?: string }> = {
  'Boiling Point': { why: 'You work towards it in every fight.' },
  'First Flame': { why: 'Your build starts in the very first fight.' },
  'Fire Collector': { why: 'Your plan counts for more than luck.', open: 'With Collectors in more branches you still get only one extra card. They take turns.' },
  'Warm Welcome': { why: 'Better against groups than against one enemy.' },
  'Jumping Flames': { why: 'No Burn is ever wasted.', open: 'Does nothing against a single enemy, such as the Cloud Jelly.' },
  'Hot Start': { why: 'Easy to understand, always useful.' },
  'Thunder Echo': { why: 'Which card goes first is a puzzle every turn.', open: 'Also with Supernova: 160 damage for one payment. Combust and Shatter get nothing from the second time, because the Burn or block is used up.' },
  'First Spark': { why: 'You always have something to play.' },
  'Storm Collector': { why: 'Your plan counts for more than luck.', open: 'With Collectors in more branches you still get only one extra card. They take turns.' },
  'Head Start': { why: 'A strong opening in every fight.' },
  'Light Work': { why: 'Also works for the free cards of other magic.', open: 'For now also for a card that is free at that moment.' },
  'Double Strike': { why: 'Fixes that Lightning Bolt is weak against one enemy.', open: 'Or should the card itself simply do this, without a mastery?' },
  'Unbreakable': { why: 'Build one gigantic bubble, then Shatter it.' },
  'First Rain': { why: 'Starts the healing build.' },
  'Ward Collector': { why: 'Your plan counts for more than luck.', open: 'With Collectors in more branches you still get only one extra card. They take turns.' },
  'Well Prepared': { why: 'Safe first turn.' },
  'Thick Bubbles': { why: 'Simple and strong.' },
  'Soft Landing': { why: 'Protects you when you make a mistake.' },
  'Stargazer': { why: 'You count down to one huge explosion.', open: 'Might be too strong, so we have to play it. Dark Bargain counts twice: as an Arcane card, and for the 5 health you pay.' },
  'First Bargain': { why: 'A warlock from the first turn.' },
  'Arcane Collector': { why: 'Your plan counts for more than luck.', open: 'With Collectors in more branches you still get only one extra card. They take turns.' },
  'Patient Mind': { why: 'Saves up mana for your Supernova, but works with every expensive card.', open: 'Comes in the place of Big Dreams, because Stargazer already gives you a Supernova.' },
  'Desperate Power': { why: 'Exciting, because you are in danger. Arcane Blast goes from 12 to 20, and Soul Drain from 8 to 16, so it also heals twice as much.' },
  'Worth the Pain': { why: 'Rewards paying a little every turn.' },
  'Firestorm': { why: 'Cheap cards become fire cards.' },
  'Smoke Screen': { why: 'Attack first, get your defence for free.' },
  'Burning Blood': { why: 'A cost that becomes a weapon.' },
  'Static Shield': { why: 'Quick turns are safe turns.' },
  'Overcharge': { why: 'Cheap cards pay for the big one.' },
  'Blood Shield': { why: 'The warlock hides behind a bubble.', open: 'Then you do not lose health, so Supernova and Vengeance get no bonus from it.' },
}

/** Also picked, but not in the suggestion. */
export const MASTERIES_LEFT_OUT: { name: string; place: string; text: string; reason: string }[] = [
  { name: 'Tinder', place: 'Fire, small', text: 'The first Burn you apply in every fight counts double.', reason: 'Fire had one too many, and this one is the least exciting.' },
  { name: 'Leftover Bubble', place: 'Ward, small', text: 'You keep up to 5 block between turns.', reason: 'Does nothing extra once you have Unbreakable.' },
  { name: 'Big Dreams', place: 'Arcane, small', text: 'Start with a Supernova instead of a Fireball.', reason: 'Stargazer already does this.' },
  { name: 'Phoenix', place: 'Fire, big', text: 'Once per fight, when you would be beaten, you come back with 20 health and all enemies get 10 Burn.', reason: 'Only helps when you are losing.' },
  { name: 'Hurricane', place: 'Storm, big', text: 'Draw 2 more cards every turn.', reason: 'Strong, but it does not change how you play as much as Thunder Echo.' },
  { name: 'Holy Light', place: 'Ward, big', text: 'Every time you heal, the enemy you aim at takes the same damage.', reason: 'Almost the same as the card Radiance.' },
  { name: 'Endless Spring', place: 'Ward, big', text: 'Heal 5 at the start of every turn.', reason: 'Could be a nice small relic.' },
  { name: 'Blood Mage', place: 'Arcane, big', text: 'When you are out of mana, you can pay 5 health for every mana you miss.', reason: 'Way too strong. With Supernova, 20 health would buy you 80 damage in your very first turn.' },
  { name: 'Dark Mirror', place: 'Arcane, big', text: 'When you pay health, ALL enemies take the same damage.', reason: 'The best one to swap in, if Stargazer is not fun.' },
  { name: 'Endless Mana', place: 'Arcane, big', text: 'You keep the mana you do not use.', reason: 'A lot like the Cracked Hourglass relic.' },
  { name: 'Deep Thought', place: 'Arcane, big', text: '4 mana every turn instead of 3, but you draw 1 card less.', reason: 'Could be a big relic.' },
  { name: 'Dark Flames', place: 'Fire + Arcane', text: 'Combust no longer uses up the Burn, but costs 5 health.', reason: 'Does nothing until you find a Combust.' },
  { name: 'Dying Star', place: 'Fire + Arcane', text: 'Supernova costs 1 less for every 3 Burn on the enemy.', reason: 'Does nothing until you find a Supernova.' },
  { name: 'Thunder Bubble', place: 'Storm + Ward', text: 'When an enemy breaks your block, deal 10 damage to ALL enemies.', reason: 'A lot like the Bubble Wand relic.' },
  { name: 'Rainstorm', place: 'Storm + Ward', text: 'Cards that heal also draw 1 card.', reason: 'A good second choice next to Static Shield.' },
]

export const STOP_NOTES: { icon: keyof typeof mapIcons; name: string; verdict: 'Keep' | 'Not sure' | 'Dropped'; note: string }[] = [
  { icon: 'battle', name: 'Battle', verdict: 'Keep', note: 'Choose one of three cards, each from another kind of magic. Idea: the map shows which kinds.' },
  { icon: 'elite', name: 'Elite', verdict: 'Keep', note: 'A huge reward for the risk: choose one of three big relics, and then a card.' },
  { icon: 'treasure', name: 'Treasure', verdict: 'Keep', note: 'A room with a chest. Always good, never a catch: choose one of two small relics, and get some coins.' },
  { icon: 'mystery', name: 'Mystery', verdict: 'Keep', note: 'A room where you get two of four deals, and you see exactly what you get. A big relic, but the boss gets 50 more health. A big relic for one of your small ones. 60 coins, but 15 less health at the start of your next fight. Two small relics for 10 maximum health. You can always walk away.' },
  { icon: 'relic', name: 'Big relic', verdict: 'Keep', note: 'The end of the first map: a big chest with three big relics, choose one. Then you go on to the second map.' },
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
  'You have 5 points for masteries and spend them in any order. Any 4 in one branch, or any 2 in both of two branches, give you one big mastery.',
  'To try out: 5 small masteries in every branch, and you can take at most 4 of them.',
  'To try out: your deck always has 12 cards. A new card replaces an old one, or you skip it.',
  'A run is two maps, both in the meadow. The first ends with a choice of three big relics, the second with the meadow boss.',
  'On the second map all enemies except the boss have 30% more health and hit 25% harder. You meet everyone once before anyone comes back.',
  'Every strategy may start out too strong. After playing, the best ones get a little weaker.',
  'Ward also heals. Arcane gets warlock-like cards that cost health, and a huge finisher.',
  'Supernova costs 10 mana, 1 less for every 5 health you lost this turn. It stays in your hand until you play it.',
  'A mystery can cost different things. A tougher boss is one of them.',
]

export const QUESTIONS = [
  'May a relic have a downside? Idea: only the ones from a mystery.',
  'Which cards are too strong or too weak? Their numbers are a first guess.',
  'Are the four deals of the mystery good? Other ideas for a cost: a bad card in your deck, or all your coins.',
]
