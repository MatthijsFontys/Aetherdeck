import { CARDS, STARTER_DECK, type School, type SpellId } from './combat/cards'
import { shuffle, type Combat } from './combat/combat'
import { ENCOUNTERS } from './combat/enemies'
import { BOSS_ROW, createMap, type RunMap, type Stop } from './map'

/** Cards you can win. You already start with the others. */
const PRIZES = Object.values(CARDS).filter((def) => !STARTER_DECK.includes(def.id))
const SCHOOLS: School[] = ['fire', 'storm', 'ward', 'arcane']

/** A walk over the map, from the first stop to the boss. */
export class Run {
  readonly place = 'Sunny Meadow'
  readonly length = BOSS_ROW
  map!: RunMap
  coins = 0
  /** Always the same number of cards: a new card replaces an old one. */
  deck: SpellId[] = []
  /** Cards to choose from after a won fight. */
  offer: SpellId[] = []
  /** Stops you have been to, in order. The last one is where you are. */
  trail: number[] = []
  /** There is still a fight to win at this stop. */
  busy = false

  /** Goes up on every change, so React knows when to render. */
  version = 0
  private listeners = new Set<() => void>()

  /** The last normal fight, so you never get the same one twice in a row. */
  private lastBattle = ''

  constructor(private combat: Combat) {
    combat.onWon = () => {
      if (!this.busy) return // a test fight
      this.coins += this.reward
      this.busy = false
      if (!this.isBoss) this.offer = rollOffer()
      this.changed()
    }
    this.begin()
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }

  private changed() {
    this.version++
    this.listeners.forEach((l) => l())
  }

  begin() {
    this.map = createMap()
    this.coins = 0
    this.deck = [...STARTER_DECK]
    this.offer = []
    this.trail = [0]
    this.busy = false
    this.changed()
  }

  get here(): Stop {
    return this.map.stops[this.trail.at(-1)!]
  }

  /** Where you can go now. */
  get choices(): number[] {
    return this.busy ? [] : this.here.next
  }

  get isBoss() {
    return this.here.kind === 'boss'
  }

  /** Coins for the fight you are in. */
  get reward() {
    return this.combat.enemies.reduce((sum, enemy) => sum + enemy.def.coins, 0)
  }

  /** Nothing happens yet at stops without a fight, so there you can walk on right away. */
  travel(id: number): boolean {
    if (!this.choices.includes(id)) return false
    this.trail = [...this.trail, id]
    this.busy = ['battle', 'elite', 'boss'].includes(this.here.kind)
    this.changed()
    return true
  }

  /** Puts a card from the offer in the place of an old one. */
  swap(old: SpellId, card: SpellId) {
    const place = this.deck.indexOf(old)
    if (place < 0 || !this.offer.includes(card)) return
    this.deck = this.deck.with(place, card)
    this.skipOffer()
  }

  skipOffer() {
    this.offer = []
    this.changed()
  }

  startFight() {
    const fits = ENCOUNTERS.filter((encounter) => encounter.stop === this.here.kind)
    const fresh = fits.filter((encounter) => encounter.id !== this.lastBattle)
    const [encounter] = shuffle(fresh.length ? fresh : fits)
    if (encounter.stop === 'battle') this.lastBattle = encounter.id
    void this.combat.start(encounter, this.deck)
  }
}

/** Three cards, each from another kind of magic, so there is usually one that fits your deck. */
function rollOffer(): SpellId[] {
  return shuffle(SCHOOLS)
    .slice(0, 3)
    .map((school) => shuffle(PRIZES.filter((def) => def.school === school))[0].id)
}
