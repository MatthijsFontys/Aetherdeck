import { CARDS, STARTER_DECK, type School, type SpellId } from './combat/cards'
import { shuffle, type Combat } from './combat/combat'
import { ENCOUNTERS } from './combat/enemies'
import { RELICS, type RelicDef, type RelicId } from './combat/relics'
import { BOSS_ROW, createMap, type RunMap, type Stop } from './map'

/** Cards you can win. You already start with the others. */
const PRIZES = Object.values(CARDS).filter((def) => !STARTER_DECK.includes(def.id))
/** In a treasure, on top of the relic. */
export const TREASURE_COINS = 25
const SCHOOLS: School[] = ['fire', 'storm', 'ward', 'arcane']

/** Something the merchant sells. */
export interface Ware<Id> {
  id: Id
  price: number
  sold: boolean
}

interface ShopStock {
  cards: Ware<SpellId>[]
  relics: Ware<RelicId>[]
}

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
  relics: RelicId[] = []
  /** Relics to choose one from, after an elite or in a treasure. */
  relicOffer: RelicId[] = []
  /** What the merchant sells at this stop. */
  shop: ShopStock = { cards: [], relics: [] }
  /** Stops you have been to, in order. The last one is where you are. */
  trail: number[] = []
  /** You are not done at this stop: a fight to win, or a room you are in. */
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
      if (this.here.kind === 'elite') this.relicOffer = this.rollRelics('big', 3)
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
    this.relics = []
    this.relicOffer = []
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

  /** A stop you walk into, without a fight. */
  get isRoom() {
    return this.here.kind === 'shop' || this.here.kind === 'treasure'
  }

  /** Coins for the fight you are in. */
  get reward() {
    return this.combat.enemies.reduce((sum, enemy) => sum + enemy.def.coins, 0)
  }

  /** Nothing happens yet at a mystery, so there you can walk on right away. */
  travel(id: number): boolean {
    if (!this.choices.includes(id)) return false
    this.trail = [...this.trail, id]
    this.busy = this.here.kind !== 'mystery'
    if (this.here.kind === 'shop') this.shop = this.fillShop()
    this.changed()
    return true
  }

  /** Puts a card from the offer in the place of an old one. */
  swap(old: SpellId, card: SpellId) {
    if (this.offer.includes(card) && this.replace(old, card)) this.skipOffer()
  }

  private replace(old: SpellId, card: SpellId): boolean {
    const place = this.deck.indexOf(old)
    if (place < 0) return false
    this.deck = this.deck.with(place, card)
    return true
  }

  skipOffer() {
    this.offer = []
    this.changed()
  }

  openTreasure() {
    this.coins += TREASURE_COINS
    this.relicOffer = this.rollRelics('small', 2)
    this.changed()
  }

  takeRelic(id: RelicId) {
    if (!this.relicOffer.includes(id)) return
    this.relics = [...this.relics, id]
    this.relicOffer = []
    this.changed()
  }

  /** Three cards of different kinds of magic, and three relics. After one fight you can pay for a card. */
  private fillShop(): ShopStock {
    const ware = <Id,>(id: Id, from: number): Ware<Id> => ({ id, price: from + 5 * Math.floor(Math.random() * 3), sold: false })
    return { cards: rollOffer().map((id) => ware(id, 20)), relics: this.rollRelics('small', 3).map((id) => ware(id, 50)) }
  }

  /** The new card takes the place of an old one, like after a fight. */
  buyCard(id: SpellId, old: SpellId): boolean {
    const ware = this.shop.cards.find((w) => w.id === id)
    if (!ware || !this.canBuy(ware) || !this.replace(old, id)) return false
    this.pay(ware)
    return true
  }

  buyRelic(id: RelicId): boolean {
    const ware = this.shop.relics.find((w) => w.id === id)
    if (!ware || !this.canBuy(ware)) return false
    this.relics = [...this.relics, id]
    this.pay(ware)
    return true
  }

  private canBuy({ price, sold }: Ware<unknown>) {
    return !sold && price <= this.coins
  }

  private pay(ware: Ware<unknown>) {
    this.coins -= ware.price
    ware.sold = true
    this.changed()
  }

  /** Back to the map, from the merchant or a treasure. */
  leaveRoom() {
    this.busy = false
    this.changed()
  }

  /** Never one you already have. */
  private rollRelics(size: RelicDef['size'], count: number): RelicId[] {
    const left = Object.values(RELICS).filter((relic) => relic.size === size && !this.relics.includes(relic.id))
    return shuffle(left)
      .slice(0, count)
      .map((relic) => relic.id)
  }

  startFight() {
    const fits = ENCOUNTERS.filter((encounter) => encounter.stop === this.here.kind)
    const fresh = fits.filter((encounter) => encounter.id !== this.lastBattle)
    const [encounter] = shuffle(fresh.length ? fresh : fits)
    if (encounter.stop === 'battle') this.lastBattle = encounter.id
    void this.combat.start(encounter, this.deck, this.relics)
  }
}

/** Three cards, each from another kind of magic, so there is usually one that fits your deck. */
function rollOffer(): SpellId[] {
  return shuffle(SCHOOLS)
    .slice(0, 3)
    .map((school) => shuffle(PRIZES.filter((def) => def.school === school))[0].id)
}
