import { CARDS, STARTER_DECK, type School, type SpellId } from './combat/cards'
import { shuffle, type Combat, type Hit } from './combat/combat'
import { ENCOUNTERS, tougher, type Encounter } from './combat/enemies'
import { RELICS, type RelicDef, type RelicId } from './combat/relics'
import { possibleDeals, type Deal } from './deals'
import { createMap, LAST_ROW, type RunMap, type Stop } from './map'
import { amountOf, cardFor, masteriesToPlay, masteryOf, startingDeck, type MasteryName } from './masteries'

/** Cards you can win. You already start with the others. */
const PRIZES = Object.values(CARDS).filter((def) => !STARTER_DECK.includes(def.id) && !def.onlyWith)
/** In a treasure, on top of the relic. */
export const TREASURE_COINS = 25
/** What the merchant asks. Stronger things cost more, so what he sells early on is simpler, not cheaper. */
export const PRICES: Partial<Record<SpellId | RelicId, number>> = {
  kindle: 20, cinder: 20, spark: 20, tailwind: 20, healingRain: 20, radiance: 20, focus: 20, darkBargain: 20,
  stoke: 25, flameWave: 25, staticCharge: 25, shatter: 25, moonwell: 25, shadowPact: 25, vengeance: 25,
  combust: 30, thunderstorm: 30, soulDrain: 30, supernova: 30,
  bottledEmber: 50, turtleCharm: 50, bloodRuby: 55, bubbleWand: 55, stormBell: 60, crackedHourglass: 60,
}
/** Where the run is kept between visits. */
const STORE = 'run'
/** Everything about a run that has to survive a refresh. */
const SAVED = [
  'act', 'map', 'trail', 'busy', 'encounter', 'met', 'coins', 'earned', 'stolen', 'deck', 'masteries', 'relics', 'reward', 'offer', 'relicOffer',
  'opened', 'shop', 'deals', 'taken', 'bossHealth', 'wound', 'lostHealth', 'stats',
] as const

/** For the ending screens. */
const NO_STATS = { fights: 0, turns: 0, hit: 0, hitBy: '' as Hit['by'] | '' }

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

/** A walk over two maps. The first ends with a big relic, the second with the boss. */
export class Run {
  readonly length = LAST_ROW
  /** Which of the two maps you are on. */
  act: 1 | 2 = 1
  map!: RunMap
  coins = 0
  /** All coins you got in this run, also the ones you spent. */
  earned = 0
  /** Taken in the fight you are in. When that fight starts again, you have it back. */
  private stolen = 0
  /** Always the same number of cards: a new card replaces an old one. */
  deck: SpellId[] = []
  /** Chosen on the title screen. They stay the same for the whole run. */
  masteries: MasteryName[] = []
  /** Coins for the last fight you won. Nothing for an enemy that flew away. */
  reward = 0
  /** Cards to choose from after a won fight. */
  offer: SpellId[] = []
  relics: RelicId[] = []
  /** Relics to choose one from, after an elite or in a treasure. */
  relicOffer: RelicId[] = []
  /** The chest at this stop is open. */
  opened = false
  /** What the merchant sells at this stop. */
  shop: ShopStock = { cards: [], relics: [] }
  /** What you can choose from at a mystery. */
  deals: Deal[] = []
  /** The deal you took at this stop. */
  taken: Deal | null = null
  /** What the deals you took cost, see `Deal`. */
  bossHealth = 0
  private wound = 0
  private lostHealth = 0
  /** What you did in this run. */
  stats = NO_STATS
  /** Stops you have been to, in order. The last one is where you are. */
  trail: number[] = []
  /** You are not done at this stop: a fight to win, or a room you are in. */
  busy = false
  /** You lost, or beat the boss. */
  private over = false

  /** Goes up on every change, so React knows when to render. */
  version = 0
  private listeners = new Set<() => void>()

  /** Which fight you are in. */
  private encounter = ''
  /** Fights you had, so you meet everyone once before anyone comes back. */
  private met: string[] = []

  constructor(private combat: Combat) {
    if (!this.load()) this.begin()
  }

  private endFight(won: boolean) {
    this.over = !won || this.isBoss
    const { turn, best, escaped } = this.combat
    const { fights, turns, hit, hitBy } = this.stats
    const isBest = best.hit > hit
    this.stats = { fights: fights + (won && !escaped ? 1 : 0), turns: turns + turn, hit: isBest ? best.hit : hit, hitBy: isBest ? best.by : hitBy }
    if (won) {
      this.reward = this.combat.enemies.reduce((sum, { def, fled }) => sum + (fled ? 0 : def.coins), 0)
      this.earn(this.reward)
      this.wound = 0
      this.stolen = 0
      this.busy = false
      if (!this.isBoss) this.offer = this.collect(this.rollOffer())
      if (this.here.kind === 'elite') this.relicOffer = this.rollBigRelics()
    }
    this.changed()
  }

  private loseCoins(coins: number) {
    this.earn(-coins)
    this.stolen += coins
    this.changed()
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }

  private changed() {
    this.save()
    this.version++
    this.listeners.forEach((l) => l())
  }

  /** There is a run to go on with. */
  get isUnderway() {
    return !this.over && (this.act === 2 || this.trail.length > 1)
  }

  private save() {
    if (this.isUnderway) localStorage.setItem(STORE, JSON.stringify(Object.fromEntries(SAVED.map((key) => [key, this[key]]))))
    else localStorage.removeItem(STORE)
  }

  /** False when there is no saved run, or one from an older version of the game that misses something. */
  private load() {
    try {
      // A run from before the ending screens has no numbers yet, and the old name of a relic.
      const saved = { stats: NO_STATS, ...JSON.parse(localStorage.getItem(STORE)!.replaceAll('overflowingChalice', 'turtleCharm')) }
      if (!SAVED.every((key) => key in saved)) return false
      for (const key of SAVED) Object.assign(this, { [key]: saved[key] })
      return true
    } catch {
      return false
    }
  }

  begin() {
    this.over = false
    this.enter(1)
    this.coins = 0
    this.earned = 0
    this.stolen = 0
    this.masteries = masteriesToPlay()
    this.deck = startingDeck(this.masteries)
    this.offer = []
    this.relics = []
    this.relicOffer = []
    this.bossHealth = 0
    this.wound = 0
    this.lostHealth = 0
    this.stats = NO_STATS
    this.met = []
    this.changed()
  }

  private enter(act: 1 | 2) {
    this.act = act
    this.map = createMap(act === 1 ? 'relic' : 'boss')
    this.trail = [0]
    this.busy = false
  }

  get title() {
    return this.act === 1 ? 'Act I: Sunny Meadow' : 'Act II: Wild Meadow'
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
    return ['shop', 'treasure', 'mystery', 'relic'].includes(this.here.kind)
  }

  travel(id: number): boolean {
    if (!this.choices.includes(id)) return false
    this.trail = [...this.trail, id]
    this.busy = true
    this.opened = false
    this.taken = null
    if (!this.isRoom) this.encounter = this.chooseFight()
    if (this.here.kind === 'shop') this.shop = this.fillShop()
    if (this.here.kind === 'mystery') this.deals = shuffle(possibleDeals(this.rollRelics('big', 2), this.rollRelics('small', 2), shuffle(this.relics.filter((id) => RELICS[id].size === 'small')))).slice(0, 2)
    this.changed()
    return true
  }

  private earn(coins: number) {
    this.coins += coins
    this.earned += coins
  }

  /** The cards of one kind of magic that you can win. With Firestorm, Fire has only one. */
  private prizes(school: School): SpellId[] {
    return [...new Set(PRIZES.filter((def) => def.school === school).map(({ id }) => cardFor(id, this.masteries)))]
  }

  /** Three cards, each from another kind of magic, so there is usually one that fits your deck. */
  private rollOffer(allowed: (id: SpellId) => boolean = () => true): SpellId[] {
    return shuffle(SCHOOLS)
      .map((school) => shuffle(this.prizes(school).filter(allowed))[0])
      .filter(Boolean)
      .slice(0, 3)
  }

  /** One card more from each Collector. If you can already choose its only card, you get one of the magic that is missing. */
  private collect(offer: SpellId[]): SpellId[] {
    for (const collector of this.masteries.filter((name) => masteryOf(name).collects)) {
      this.combat.use(collector)
      const fresh = (school: School) => this.prizes(school).filter((id) => !offer.includes(id))
      const own = fresh(masteryOf(collector).collects!)
      const missing = SCHOOLS.filter((school) => !offer.some((id) => CARDS[id].school === school)).flatMap(fresh)
      const [extra] = shuffle(own.length ? own : missing)
      if (extra) offer = [...offer, extra]
    }
    return offer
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
    this.opened = true
    if (this.here.kind === 'treasure') this.earn(TREASURE_COINS)
    this.relicOffer = this.here.kind === 'relic' ? this.rollBigRelics() : this.rollRelics('small', 2)
    this.changed()
  }

  takeRelic(id: RelicId) {
    if (!this.relicOffer.includes(id)) return
    this.relics = [...this.relics, id]
    this.relicOffer = []
    this.changed()
  }

  /**
   * Three cards of different kinds of magic, and up to three relics. Only things you could have paid for
   * if you had saved all your coins, so early in a run there are fewer relics, or none.
   */
  private fillShop(): ShopStock {
    const price = (id: SpellId | RelicId) => (PRICES[id] ?? Infinity) - this.discount(id)
    const inReach = (id: SpellId | RelicId) => price(id) <= this.earned
    const ware = <Id extends SpellId | RelicId>(id: Id): Ware<Id> => ({ id, price: price(id), sold: false })
    return { cards: this.rollOffer(inReach).map(ware), relics: this.rollRelics('small', Infinity).filter(inReach).slice(0, 3).map(ware) }
  }

  /** Every Collector makes the cards of its magic cheaper. */
  private discount(id: SpellId | RelicId) {
    const collector = id in CARDS && this.masteries.find((name) => masteryOf(name).collects === CARDS[id as SpellId].school)
    return collector ? amountOf(collector) : 0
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

  takeDeal(deal: Deal) {
    if (!this.deals.includes(deal)) return
    this.deals = []
    this.taken = deal
    this.relics = [...this.relics.filter((id) => id !== deal.give), ...deal.relics]
    this.earn(deal.coins)
    this.bossHealth += deal.bossHealth
    this.wound += deal.wound
    this.lostHealth += deal.maxHealth
    this.changed()
  }

  /** Back to the map, from a room. After the big relic that is the second map. */
  leaveRoom() {
    if (this.here.kind === 'relic') this.enter(2)
    this.busy = false
    this.changed()
  }

  /** Three to choose from. Small ones fill up the places once you have most of the big ones. */
  private rollBigRelics() {
    return [...this.rollRelics('big', 3), ...this.rollRelics('small', 3)].slice(0, 3)
  }

  /** Never one you already have. */
  private rollRelics(size: RelicDef['size'], count: number): RelicId[] {
    const left = Object.values(RELICS).filter((relic) => relic.size === size && !this.relics.includes(relic.id))
    return shuffle(left)
      .slice(0, count)
      .map((relic) => relic.id)
  }

  private chooseFight() {
    const fits = ENCOUNTERS.filter((encounter) => encounter.stop === this.here.kind)
    const times = ({ id }: Encounter) => this.met.filter((met) => met === id).length
    const fewest = Math.min(...fits.map(times))
    const [encounter] = shuffle(fits.filter((fit) => times(fit) === fewest))
    this.met.push(encounter.id)
    return encounter.id
  }

  /** Also after a refresh in the middle of it: then the same fight starts again. */
  startFight() {
    this.earn(this.stolen)
    this.stolen = 0
    const encounter = ENCOUNTERS.find(({ id }) => id === this.encounter)!
    const enemies = encounter.enemies.map((enemy) => {
      if (this.isBoss) return { ...enemy, hp: enemy.hp + this.bossHealth }
      return this.act === 2 ? tougher(enemy) : enemy
    })
    const options = { lostHealth: this.lostHealth, wound: this.wound, masteries: this.masteries, coins: this.coins }
    void this.combat.start({ ...encounter, enemies }, this.deck, this.relics, { ...options, onEnd: (won) => this.endFight(won), onStolen: (coins) => this.loseCoins(coins) })
  }
}
