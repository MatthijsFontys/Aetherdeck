import { amountOf, cardFor, type MasteryName } from '../masteries'
import { CARDS, SPORE, type CardDef, type School, type Situation, type SpellId } from './cards'
import { colorOf, DROPS_AT, stanceOf, STANCES, WEAK, type Encounter, type EnemyDef, type Intent } from './enemies'
import { RELICS, type RelicId } from './relics'

export interface Unit {
  id: string
  name: string
  hp: number
  maxHp: number
  block: number
  burn: number
  strength: number
}

export interface Enemy extends Unit {
  def: EnemyDef
  step: number
  /** Number of the place where it stands. */
  place: number
  x: number
  /** Health at the end of its last turn, to know how much you hurt it since. */
  before: number
  /** The next card that hits it only blows away its dust. */
  dusty: boolean
  acorns: number
  /** Underground: only Burn reaches it. */
  under: boolean
  /** You played the card it marked. */
  foiled: boolean
  /** Coins it took from you. */
  stolen: number
  /** Flew away, so it is not beaten. */
  fled: boolean
  /** Beaten, and no longer on the battlefield. */
  gone: boolean
}

export interface Card {
  uid: number
  def: CardDef
  /** Costs this much more, until your next turn. */
  raised: number
}

export type Phase = 'intro' | 'player' | 'enemy' | 'won' | 'lost'

export interface Hit {
  dealt: number
  blocked: number
  /** `self` is health you pay for a card. `charge` is the extra zap of Static Charge. `relic` is also a mastery. */
  by: SpellId | 'burn' | 'stink' | 'enemy' | 'self' | 'charge' | 'relic'
}

/** What the rules need from the battlefield. Awaited calls end when the blow lands. */
export interface Stage {
  start(enemies: Enemy[]): Promise<void>
  /** A helper joins the fight. */
  arrive(enemy: Enemy): Promise<void>
  /** An enemy turns into something else, such as two smaller ones. Ends when you can see them. */
  become(enemyId: string, next: Enemy[]): Promise<void>
  /** `damage` is what each target is about to get, so big hits can look big. */
  cast(spell: SpellId, targetIds: string[], damage: number): Promise<void>
  /** Shows which enemy your cards hit. Null when there is nothing to choose. */
  aim(enemyId: string | null): void
  /** The mouse is over an enemy you can choose. */
  hover(enemyId: string | null): void
  /** `blow` counts the hits of a combo, from 0. */
  attack(enemyId: string, blow: number): Promise<void>
  puff(enemyId: string): Promise<void>
  guard(enemyId: string): Promise<void>
  /** Heals its friends. Ends when the magic reaches them. */
  tend(enemyId: string, friendIds: string[]): Promise<void>
  /** What only this enemy does in its turn, such as a dust bath. */
  special(enemyId: string): Promise<void>
  hurt(unitId: string, hit: Hit): void
  heal(unitId: string, amount: number): void
  setBurning(unitId: string, burning: boolean): void
  /** Called on every change, for enemies that look different during the fight. */
  show(enemies: Enemy[]): void
  die(unitId: string): Promise<void>
  celebrate(): Promise<void>
}

export type Sound = 'draw' | 'shuffle' | 'turn' | 'relic' | 'win' | 'lose'

const HERO_HEALTH = 60
const HAND_SIZE = 5
const MAX_HAND = 9
/** The slowest enemy is back in its place this long after its blow. */
const WAY_BACK = 740
/** These work at every so many cards in a turn. */
const EVERY: Partial<Record<RelicId | MasteryName, number>> = { 'Static Shield': 3, thunderbloom: 3, stormBell: 4 }
/** How many cards this one counts for. */
const countsFor = ({ counts = 1 }: CardDef) => counts
/** With Boiling Point, an enemy with this much Burn explodes. */
const BOILING = 15
/** How long one card flies from the graveyard to the draw pile, and the time between two cards. */
export const SHUFFLE_FLIGHT = 620
const SHUFFLE_GAP = 60
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))

export class Combat {
  phase: Phase = 'intro'
  turn = 0
  mana = 0
  readonly maxMana = 3
  hero!: Unit
  enemies: Enemy[] = []
  /** Who you are fighting, as one name. */
  foe = ''
  private places: number[] = []
  /** The enemy you chose to hit. */
  private aim = ''
  cards: Card[] = []
  drawPile: Card[] = []
  hand: Card[] = []
  playing: Card[] = []
  discardPile: Card[] = []
  /** The roots of the Old Oak hold this card, so you cannot play it this turn. */
  rooted?: Card
  /** The Storm Falcon aims at this card. Play it, and the dive is weaker. */
  marked?: Card
  /** From a sleep potion: you draw this many cards less this turn. */
  sleepy = 0
  /** From the Skunk: health you lose at the end of every turn. */
  stink = 0
  /** A Spore card that shows itself, before it goes into your draw pile. */
  planted?: Card
  /** On their way from the graveyard to the draw pile. */
  shuffling: Card[] = []

  relics: RelicId[] = []
  masteries: MasteryName[] = []
  /** How often each relic and mastery did something this fight, so the screen can show it. */
  uses: Partial<Record<RelicId | MasteryName, number>> = {}
  /** The magic of the last card you played this fight. */
  lastSchool: School | null = null

  /** Extra mana you get at the start of your next turn. */
  savedMana = 0
  /** Damage that every next card also deals this turn. */
  charge = 0
  /** Health you lost this fight, for Vengeance. */
  private wounds = 0
  /** Health you paid since your last attack, for the Voodoo Doll. */
  private grudge = 0
  /** This turn, for cards that count. */
  private healed = 0
  private radiances = 0
  private lost = 0
  private played = 0
  /** Cards of each kind of magic you played this turn. Counts from the click, because the next card may get cheaper. */
  private playedOf: Partial<Record<School, number>> = {}
  /** Whether you already played an Arcane card that costs mana this turn. */
  private paidArcane = false
  private hasPaid = false
  /** Arcane cards you played this fight, for Stargazer. Also counts from the click. */
  private stars = 0

  /** What you have left for thieves. */
  private coins = 0

  /** The last animation is done, so the result can be shown. */
  settled = false

  /** Called once when the fight is over, before the result is shown. */
  private onEnd?: (won: boolean) => void
  /** An enemy took this many of your coins. Below zero when you get them back. */
  private onStolen?: (coins: number) => void

  /** The hardest blow you dealt this fight, for the ending screen. */
  best: { hit: number; by: Hit['by'] | '' } = { hit: 0, by: '' }

  /** Goes up on every change, so React knows when to render. */
  version = 0
  private listeners = new Set<() => void>()
  /** Dealing and played cards happen one by one, even when cards are clicked quickly. */
  private queue: Promise<void> = Promise.resolve()
  private waiting = 0

  constructor(
    private stage: Stage,
    private sound: (name: Sound) => void,
  ) {}

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }

  private changed() {
    const canChoose = this.phase !== 'intro' && this.reachable().length > 1
    this.stage.aim(canChoose ? this.target!.id : null)
    if (this.phase !== 'intro') this.stage.show(this.livingEnemies())
    this.version++
    this.listeners.forEach((l) => l())
  }

  async start({ name, enemies, places }: Encounter, deck: SpellId[], relics: RelicId[] = [], { lostHealth = 0, wound = 0, masteries = [] as MasteryName[], coins = Infinity, onEnd = undefined as Combat['onEnd'], onStolen = undefined as Combat['onStolen'] } = {}) {
    const maxHp = HERO_HEALTH - lostHealth
    this.phase = 'intro'
    this.onEnd = onEnd
    this.onStolen = onStolen
    this.settled = false
    this.coins = coins
    this.turn = 0
    this.mana = 0
    this.savedMana = 0
    this.charge = 0
    this.wounds = 0
    this.grudge = 0
    this.best = { hit: 0, by: '' }
    this.relics = relics
    this.masteries = masteries
    this.uses = {}
    this.stars = 0
    this.lastSchool = null
    this.hero = { id: 'hero', name: 'Mage', hp: Math.max(1, maxHp - wound), maxHp, block: 0, burn: 0, strength: 0 }
    this.foe = name
    this.places = places
    this.enemies = enemies.map((def, place) => this.meet(def, place))
    this.aim = ''
    this.cards = deck.map((id, uid) => ({ uid, def: CARDS[cardFor(id, masteries)], raised: 0 }))
    this.drawPile = shuffle(this.cards)
    this.hand = []
    this.playing = []
    this.discardPile = []
    this.shuffling = []
    this.rooted = undefined
    this.marked = undefined
    this.planted = undefined
    this.sleepy = 0
    this.stink = 0
    this.changed()
    await this.stage.start(this.enemies)
    this.welcome(this.enemies)
    await this.startTurn()
  }

  private meet(def: EnemyDef, place: number): Enemy {
    return { id: `enemy${place}`, name: def.name, hp: def.hp, maxHp: def.hp, block: 0, burn: 0, strength: 0, def, step: 0, place, x: this.places[place], before: def.hp, dusty: false, acorns: def.acorns ?? 0, under: false, foiled: false, stolen: 0, fled: false, gone: false }
  }

  /** Warm Welcome, for every enemy that joins the fight. */
  private welcome(enemies: Enemy[]) {
    if (!this.has('Warm Welcome')) return
    for (const enemy of enemies) this.ignite(enemy, amountOf('Warm Welcome'))
    this.use('Warm Welcome')
  }

  /** The enemy that your next card hits. */
  get target(): Enemy | undefined {
    const reachable = this.reachable()
    return reachable.find((e) => e.id === this.aim) ?? reachable[0]
  }

  hoverOver(enemy: Enemy | null) {
    this.stage.hover(enemy && enemy.id)
  }

  aimAt(enemy: Enemy) {
    this.aim = enemy.id
    this.changed()
  }

  /** From left to right, and around again. `step` is 1 or -1. */
  aimNext(step: number) {
    const row = this.reachable().sort((a, b) => a.x - b.x)
    this.aimAt(row.at((row.indexOf(this.target!) + step) % row.length)!)
  }

  /** What a card costs right now. */
  costOf({ def, raised }: Card) {
    if (this.isHotStart(def)) return 0
    const discount = def.discountPer ? Math.floor(this.lost / def.discountPer) : 0
    const starlight = def.id === 'supernova' && this.has('Stargazer') ? this.stars * amountOf('Stargazer') : 0
    return Math.max(0, def.cost + raised - discount - (this.isPure(def) ? RELICS.pureCrystal.amount : 0) - this.overcharge(def) - starlight)
  }

  /** The first Fire card of this fight. */
  private isHotStart({ school }: CardDef) {
    return school === 'fire' && this.has('Hot Start') && !this.uses['Hot Start']
  }

  /** Hot Start gives a card that is already free twice as much Burn. */
  private heated(def: CardDef): CardDef {
    return def.burn && !def.cost && this.isHotStart(def) ? { ...def, burn: def.burn * 2 } : def
  }

  /** What the Storm cards of this turn take off your first Arcane card. Cards that are always free do not use it up. */
  private overcharge({ school, cost }: CardDef) {
    return school === 'arcane' && cost && this.has('Overcharge') && !this.paidArcane ? (this.playedOf.storm ?? 0) * amountOf('Overcharge') : 0
  }

  /** The third card of the same magic this turn, with the Pure Crystal. */
  private isPure({ school }: CardDef) {
    return this.has('pureCrystal') && this.playedOf[school] === 2
  }

  has(what: RelicId | MasteryName) {
    return [...this.relics, ...this.masteries].includes(what)
  }

  /** What a relic or mastery is counting, if it counts something. */
  countOf(what: RelicId | MasteryName) {
    const every = EVERY[what]
    if (every) return this.played % every
    if (what === 'voodooDoll') return this.grudge * RELICS.voodooDoll.amount
    return what === 'Stargazer' ? this.stars : 0
  }

  /** You have it, and the card you just played was the third, the sixth and so on. `before` is how many you had played. */
  private isReady(what: RelicId | MasteryName, before: number) {
    const every = EVERY[what]!
    return this.has(what) && Math.floor(this.played / every) > Math.floor(before / every)
  }

  /** The icon lights up. */
  use(what: RelicId | MasteryName) {
    this.uses = { ...this.uses, [what]: (this.uses[what] ?? 0) + 1 }
    this.sound('relic')
    this.changed()
  }

  /** A relic or mastery that hits enemies by itself, just after the blow before it. */
  private async strike(what: RelicId | MasteryName, amount: number, enemies: Enemy[], pause = 220) {
    const targets = enemies.filter((enemy) => !enemy.under)
    if (!targets.length) return
    this.changed()
    await wait(pause)
    this.use(what)
    for (const target of targets) this.damage(target, amount, 'relic')
    this.changed()
  }

  canPlay(card: Card) {
    if (card === this.rooted || card.def.unplayable || (card.def.target !== 'self' && !this.target)) return false
    return this.phase === 'player' && this.hand.includes(card) && this.costOf(card) <= this.mana
  }

  play(card: Card): boolean {
    if (!this.canPlay(card)) return false
    const cost = this.costOf(card)
    this.mana -= cost
    if (this.isPure(card.def)) this.use('pureCrystal')
    const def = this.heated(card.def)
    if (this.isHotStart(card.def)) this.use('Hot Start')
    if (this.overcharge(card.def)) this.use('Overcharge')
    this.playedOf[card.def.school] = (this.playedOf[card.def.school] ?? 0) + countsFor(card.def)
    if (card.def.school === 'arcane') {
      if (card.def.cost) this.paidArcane = true
      if (card.def.id === 'supernova') this.stars = 0
      else {
        this.stars++
        if (this.has('Stargazer')) this.use('Stargazer')
      }
    }
    this.hand = this.hand.filter((c) => c !== card)
    this.playing = [...this.playing, card]
    if (card === this.marked) this.foil()
    this.changed()
    const { target } = this // so a card still hits the enemy you chose when you clicked it
    void this.enqueue(() => this.resolve(card, def, cost, target))
    return true
  }

  /** The marked card is played, so every dive is weaker. */
  private foil() {
    this.marked = undefined
    for (const enemy of this.livingEnemies()) enemy.foiled = true
  }

  async endTurn() {
    if (this.phase !== 'player') return
    this.phase = 'enemy'
    this.changed()
    await this.queue
    if (this.isOver()) return

    this.discardPile = [...this.discardPile, ...this.hand.filter((c) => !c.def.stays)]
    this.hand = this.hand.filter((c) => c.def.stays)
    this.rooted = undefined
    this.marked = undefined
    this.sleepy = 0
    if (this.has('crackedHourglass') && this.mana) {
      const kept = Math.min(this.mana, RELICS.crackedHourglass.amount)
      this.mana -= kept
      this.savedMana += kept
      this.use('crackedHourglass')
    }
    this.changed()
    await wait(450)

    const { target } = this
    const moonlight = Math.floor(this.hero.block * RELICS.moonPendant.amount)
    if (this.has('moonPendant') && moonlight && target) {
      await this.strike('moonPendant', moonlight, [target])
      await wait(450)
      await this.checkEnd()
      if (this.isOver()) return
    }
    if (this.stink) {
      await this.smell()
      if (this.isOver()) return
    }

    for (const enemy of this.livingEnemies()) {
      if (enemy.hp > 0) await this.enemyTurn(enemy) // it can be beaten in the turn of another one, by Boiling Point
      if (this.isOver()) return
    }
    await wait(250)
    await this.startTurn()
  }

  /** Ignores block. It is not an attack and not health you pay, so relics and masteries for those do nothing. */
  private async smell() {
    const dealt = Math.min(this.hero.hp, this.stink)
    this.hero.hp -= dealt
    this.wounds += dealt
    this.stage.hurt('hero', { dealt, blocked: 0, by: 'stink' })
    this.changed()
    await wait(550)
    await this.checkEnd()
  }

  intentOf(enemy: Enemy): Intent {
    const left = this.livingEnemies().length
    const pattern = (left === 1 && enemy.def.alone) || enemy.def.pattern
    const intent = pattern[enemy.step % pattern.length]
    if (intent.kind !== 'attack') return intent
    const damage = (enemy.foiled && intent.foiled) || (intent.choir?.[left - 1] ?? intent.damage)
    return { ...intent, damage: this.hitOf(enemy, damage), hits: intent.throws ? enemy.acorns : intent.hits, steals: intent.steals && Math.min(intent.steals, this.coins) }
  }

  /** What one blow of this enemy does now. */
  hitOf({ def, strength }: Enemy, damage: number) {
    return Math.round(damage * (def.power ?? 1)) + strength
  }

  /** Damage a card in your hand would do now, or null if that is just what its text says. */
  damageNow(card: Card): number | null {
    const { def } = card
    const { target } = this
    if (!target || def.target === 'self') return null
    const isEcho = this.has('Thunder Echo') && !this.played && !this.playing.length // the first time blows away the dust, the second time hits
    if (target.dusty && !isEcho) return 0
    if (!def.damage) return null
    const full = this.damageOf(def, this.costOf(card), target, this.played + [...this.playing, card].reduce((sum, { def }) => sum + countsFor(def), 0))
    const amount = this.received(target, full, def.id)
    if (typeof def.damage !== 'function' && amount === full) return null
    return this.isDoubleStrike(def) ? amount * 2 : amount
  }

  /** The text of a card in your hand, with what your masteries make of its numbers. */
  textNow(card: Card): string {
    const { def } = card
    const change = (text: string, printed: number | string, now: number | string) => text.replace(`{${printed}}`, `{${now}}`)
    let { text } = def
    if (typeof def.damage === 'number') {
      const damage = def.damage + this.extraDamage(def, this.costOf(card))
      text = change(text, def.damage, this.isDoubleStrike(def) ? `${damage}×2` : damage)
    }
    if (def.block) text = change(text, def.block, this.blockFrom(def))
    if (def.burn) text = change(text, `${def.burn} Burn`, `${this.heated(def).burn} Burn`)
    if (def.heal) text = change(text, def.heal, this.healingFrom(def.heal))
    if (def.nextMana) text = change(text, def.nextMana, this.nextManaFrom(def))
    return text
  }

  private damageOf(def: CardDef, cost: number, target: Unit, played: number) {
    const damage = typeof def.damage === 'function' ? def.damage(this.situation(target, played)) : (def.damage ?? 0)
    return damage && damage + this.extraDamage(def, cost)
  }

  /** Masteries that make a card hit harder right now. The Voodoo Doll comes on top. */
  private boosts({ school }: CardDef, cost: number): MasteryName[] {
    const boosts: MasteryName[] = []
    if (this.has('Light Work') && cost === 0) boosts.push('Light Work')
    if (this.has('Desperate Power') && school === 'arcane' && this.hero.hp < this.hero.maxHp / 2) boosts.push('Desperate Power')
    return boosts
  }

  private extraDamage(def: CardDef, cost: number) {
    return this.boosts(def, cost).reduce((sum, mastery) => sum + amountOf(mastery), this.countOf('voodooDoll'))
  }

  private isDoubleStrike({ id }: CardDef) {
    return id === 'lightning' && this.has('Double Strike') && this.reachable().length === 1
  }

  /** What damage becomes when the enemy has the colour of the magic, or a stance. */
  received(unit: Unit, amount: number, by: Hit['by']): number {
    const enemy = this.enemies.find((e) => e === unit)
    const stance = enemy && stanceOf(enemy)
    if (amount && stance) return Math.max(1, Math.round(amount * STANCES[stance].takes))
    const school = by === 'burn' ? 'fire' : by === 'charge' ? CARDS.staticCharge.school : by in CARDS ? CARDS[by as SpellId].school : null
    if (!amount || !school || !enemy || colorOf(enemy) !== school) return amount
    return Math.max(1, Math.round(amount * WEAK))
  }

  private situation(target: Unit, played: number): Situation {
    return { burn: target.burn, block: this.hero.block, lost: this.wounds, healed: this.healed, radiances: this.radiances, played }
  }

  livingEnemies() {
    return this.enemies.filter((e) => e.hp > 0)
  }

  /** Everyone your cards can hit. */
  reachable() {
    return this.livingEnemies().filter((e) => !e.under)
  }

  /** The enemy that got away, if there is one. */
  get escaped() {
    return this.enemies.find((e) => e.fled)
  }

  /** Your turn, and no card is being dealt or played. Only then is it safe to leave the fight. */
  get idle() {
    return this.phase === 'player' && !this.waiting
  }

  private enqueue(job: () => Promise<void>) {
    this.waiting++
    this.queue = this.queue.then(job).then(() => {
      this.waiting--
      this.changed()
    })
    return this.queue
  }

  private isOver() {
    return this.phase === 'won' || this.phase === 'lost'
  }

  private async startTurn() {
    this.turn++
    if (this.has('Unbreakable') && this.hero.block) this.use('Unbreakable')
    else this.hero.block = 0
    this.mana = this.maxMana + this.savedMana
    this.savedMana = 0
    this.charge = 0
    this.healed = 0
    this.radiances = 0
    this.lost = 0
    for (const card of this.cards) card.raised = 0
    this.hasPaid = false
    this.played = 0
    this.playedOf = {}
    this.paidArcane = false
    this.phase = 'player'
    this.sound('turn')
    let cards = HAND_SIZE - this.sleepy
    if (this.turn === 1 && this.has('Well Prepared')) {
      this.hero.block += amountOf('Well Prepared')
      this.use('Well Prepared')
    }
    if (this.turn === 1 && this.has('Head Start')) {
      cards += amountOf('Head Start')
      this.use('Head Start')
    }
    this.changed()
    await this.enqueue(async () => {
      await this.draw(cards)
      await this.meddle()
    })
  }

  /** What enemies do to the cards you just drew. */
  private async meddle() {
    for (const enemy of this.livingEnemies()) {
      if (enemy.def.roots) {
        await this.stage.special(enemy.id)
        const options = this.options()
        if (options.length > 1) [this.rooted] = shuffle(options) // never the only card you can play
        this.changed()
      }
      const intent = this.intentOf(enemy)
      if (intent.kind === 'attack' && intent.foiled) {
        await this.stage.special(enemy.id)
        ;[this.marked] = shuffle(this.options())
        if (!this.marked) this.foil() // nothing you could do about it, so it does not count
        this.changed()
      }
    }
  }

  /** Cards you could play now, and live. */
  private options() {
    return this.hand.filter((card) => this.canPlay(card) && (card.def.pay ?? 0) < this.hero.hp)
  }

  /** An `extra` card is one that you draw during your turn. */
  private async draw(count: number, extra = false) {
    for (let i = 0; i < count && this.hand.length < MAX_HAND; i++) {
      if (!this.drawPile.length) {
        if (!this.discardPile.length) return
        await this.reshuffle()
      }
      const [card, ...rest] = this.drawPile
      this.drawPile = rest
      this.hand = [...this.hand, card]
      this.sound('draw')
      this.changed()
      await wait(80)
      if (extra && this.has('magiciansDeck')) {
        await this.strike('magiciansDeck', RELICS.magiciansDeck.amount, shuffle(this.reachable()).slice(0, 1), 60)
        await this.checkEnd()
        if (this.isOver()) return
      }
    }
  }

  /** The graveyard goes back into the draw pile, card by card. */
  private async reshuffle() {
    await Promise.all(
      shuffle(this.discardPile).map(async (card, i) => {
        await wait(i * SHUFFLE_GAP)
        this.discardPile = this.discardPile.filter((c) => c !== card)
        this.shuffling = [...this.shuffling, card]
        this.sound('shuffle')
        this.changed()
        await wait(SHUFFLE_FLIGHT)
        this.shuffling = this.shuffling.filter((c) => c !== card)
        this.drawPile = [...this.drawPile, card]
        this.changed()
      }),
    )
    await wait(120)
  }

  /** `def` is the card as it was when you played it. */
  private async resolve(card: Card, def: CardDef, cost: number, aimed?: Enemy) {
    let draws = def.draw ?? 0
    if (!this.isOver()) {
      const before = this.played
      this.played += countsFor(def)
      await this.perform(def, cost, aimed)
      if (this.has('Thunder Echo') && !before && this.hero.hp > 0 && !this.allBeaten()) {
        await this.checkEnd() // who is beaten now leaves first, so the echo hits another enemy
        this.use('Thunder Echo')
        await this.perform(def, cost, aimed, true)
        draws *= 2
      }
      if (this.hero.hp > 0) {
        if (def.pay && !this.hasPaid) {
          this.hasPaid = true
          if (this.has('Worth the Pain')) {
            draws += amountOf('Worth the Pain')
            this.use('Worth the Pain')
          }
        }
        if (this.isReady('Static Shield', before) && this.hero.block) await this.strike('Static Shield', this.hero.block, this.livingEnemies())
        if (this.isReady('thunderbloom', before)) {
          this.mana += RELICS.thunderbloom.amount
          this.use('thunderbloom')
        }
        if (this.has('prism') && this.lastSchool && this.lastSchool !== def.school) await this.strike('prism', RELICS.prism.amount, this.livingEnemies())
        if (this.isReady('stormBell', before)) await this.strike('stormBell', RELICS.stormBell.amount, this.livingEnemies())
      }
      this.lastSchool = def.school
    }
    this.playing = this.playing.filter((c) => c !== card)
    this.changed()
    await this.checkEnd()
    if (draws && !this.isOver()) await this.draw(draws, true)
    if (def.returns && !this.isOver() && this.hand.length < MAX_HAND) {
      card.raised++
      this.hand = [...this.hand, card]
      this.sound('draw')
    } else this.discardPile = [...this.discardPile, card]
    this.changed()
  }

  /** What a card does. `echo` is the second time with Thunder Echo: then it is already paid. */
  private async perform(def: CardDef, cost: number, aimed?: Enemy, echo = false) {
    const { charge } = this // before the card itself, so Static Charge does not zap for its own card
    const single = () => (aimed && aimed.hp > 0 ? aimed : this.target)
    const targets = def.target === 'all' ? this.reachable() : def.target === 'enemy' ? [single()].filter((e) => !!e) : []
    const dusty = targets.filter((target) => target.dusty)
    const amounts = targets.map((target) => (target.dusty ? 0 : this.damageOf(def, cost, target, this.played)))
    const boosts = amounts.some(Boolean) ? this.boosts(def, cost) : []
    const twice = this.isDoubleStrike(def) && !dusty.length
    await this.stage.cast(def.id, targets.map((t) => t.id), Math.max(0, ...targets.map((t, i) => this.received(t, amounts[i], def.id))))
    for (const mastery of boosts) this.use(mastery)
    if (def.id === 'radiance') this.radiances++
    if (this.grudge && amounts.some(Boolean)) {
      this.grudge = 0 // before you pay, so what this card costs counts for the next attack
      this.use('voodooDoll')
    }
    const paid = this.affectHero(def, echo)
    if (!this.hero.hp) return
    const reached = targets.filter((target) => !target.dusty)
    const burn = targets.reduce((sum, target, i) => sum + (reached.includes(target) ? this.affectEnemy(def, target, amounts[i]) : 0), 0)
    const smoke = this.has('Smoke Screen') ? Math.floor(burn * amountOf('Smoke Screen')) : 0
    if (smoke) {
      this.hero.block += smoke
      this.use('Smoke Screen')
    }
    if (twice && targets[0].hp > 0) {
      this.changed()
      await this.stage.cast(def.id, [targets[0].id], this.received(targets[0], amounts[0], def.id))
      this.damage(targets[0], amounts[0], def.id)
      this.use('Double Strike')
    }
    for (let i = 0; charge && i < countsFor(def); i++) {
      const next = single()
      if (!next) break
      if (next.dusty) {
        next.dusty = false
        continue
      }
      this.changed()
      await wait(140)
      this.damage(next, charge, 'charge')
    }

    for (const enemy of dusty) enemy.dusty = false
    if (dusty.length) this.changed()

    const burned = new Set(this.burnFrom(def) ? reached : [])
    const bleeding = single()
    if (this.has('Burning Blood') && paid && bleeding) {
      this.ignite(bleeding, paid)
      burned.add(bleeding)
      this.use('Burning Blood')
    }
    const burning = [...burned].filter((enemy) => enemy.hp > 0)
    if (this.has('phoenixFeather') && burning.length) {
      this.changed()
      await wait(220)
      this.use('phoenixFeather')
      for (const enemy of burning) this.damage(enemy, enemy.burn, 'burn')
    }
  }

  /** Returns the health you paid. */
  private affectHero(def: CardDef, echo: boolean): number {
    const { hero } = this
    let dealt = 0
    if (def.pay && !echo) {
      dealt = Math.min(hero.hp, def.pay)
      hero.hp -= dealt
      this.lost += dealt
      this.wounds += dealt
      if (this.has('voodooDoll')) this.grudge += dealt
      this.stage.hurt('hero', { dealt, blocked: 0, by: 'self' })
      if (!hero.hp) return dealt
      if (this.has('Blood Shield')) {
        this.healed += this.healingFrom(dealt)
        this.use('Blood Shield')
        if (this.has('pearlHarp')) this.use('pearlHarp')
      }
      if (this.has('bloodRuby')) {
        hero.block += RELICS.bloodRuby.amount
        this.use('bloodRuby')
      }
    }
    this.mana += def.mana ?? 0
    this.savedMana += this.nextManaFrom(def)
    if (this.nextManaFrom(def) > (def.nextMana ?? 0)) this.use('Patient Mind')
    this.charge += def.charge ?? 0
    hero.block += this.blockFrom(def)
    if (def.block && this.has('Thick Bubbles')) this.use('Thick Bubbles')
    if (def.heal) this.heal(def.heal)
    if (def.uses === 'block') hero.block -= Math.floor(hero.block / 2)
    return dealt
  }

  private blockFrom(def: CardDef) {
    return def.block ? def.block + (this.has('Thick Bubbles') ? amountOf('Thick Bubbles') : 0) : 0
  }

  private healingFrom(amount: number) {
    return this.has('pearlHarp') ? amount * RELICS.pearlHarp.amount : amount
  }

  private nextManaFrom(def: CardDef) {
    const isFirstFocus = def.id === 'focus' && this.has('Patient Mind') && !this.uses['Patient Mind']
    return (def.nextMana ?? 0) + (isFirstFocus ? amountOf('Patient Mind') : 0)
  }

  /** Burn that a card applies to everyone it hits. */
  private burnFrom(def: CardDef) {
    const ember = this.has('bottledEmber') && def.school === 'storm' && def.damage ? RELICS.bottledEmber.amount : 0
    return (def.burn ?? 0) + ember
  }

  /** Returns the Burn it applied. */
  private affectEnemy(def: CardDef, target: Enemy, amount: number) {
    if (def.uses === 'burn') target.burn = 0
    if (amount) {
      const dealt = this.damage(target, amount, def.id)
      if (def.drain && dealt) this.heal(dealt)
    }
    const { burn } = target
    if (target.hp > 0) {
      target.burn += this.burnFrom(def)
      if (def.doubleBurn) target.burn *= 2
    }
    this.stage.setBurning(target.id, target.burn > 0 && target.hp > 0)
    return target.burn - burn
  }

  /** Burn that does not come from the card itself. */
  private ignite(enemy: Enemy, burn: number) {
    enemy.burn += burn
    this.stage.setBurning(enemy.id, true)
  }

  private heal(amount: number) {
    const { hero } = this
    amount = this.healingFrom(amount)
    if (this.has('pearlHarp')) this.use('pearlHarp')
    const extra = Math.max(0, hero.hp + amount - hero.maxHp)
    this.healed += amount
    hero.hp += amount - extra
    this.stage.heal('hero', amount)
    if (extra && this.has('turtleCharm')) {
      hero.block += extra
      this.use('turtleCharm')
    }
  }

  /** Health that an enemy like the Axolotl gets back at the end of your turn. */
  regrowth({ def, before, hp }: Enemy) {
    return def.regrows ? Math.floor((before - hp) / 2) : 0
  }

  /** Returns the health it really got back. */
  private mend(enemy: Enemy, amount: number) {
    const healed = Math.min(amount, enemy.maxHp - enemy.hp)
    enemy.hp += healed
    if (healed) this.stage.heal(enemy.id, healed)
    this.changed()
    return healed
  }

  private async enemyTurn(enemy: Enemy) {
    if (this.mend(enemy, this.regrowth(enemy))) await wait(750)
    if (!enemy.def.keepsBlock) enemy.block = 0
    if (enemy.burn > 0) {
      // Burn ignores block and gets one weaker every turn, or stronger with the Dragon Heart.
      this.damage(enemy, enemy.burn, 'burn')
      if (this.has('dragonHeart') && enemy.hp > 0) {
        enemy.burn += RELICS.dragonHeart.amount
        this.use('dragonHeart')
      } else enemy.burn--
      if (!enemy.burn) this.stage.setBurning(enemy.id, false)
      this.changed()
      await wait(550)
      await this.checkEnd()
      if (enemy.hp <= 0) return
    }

    await this.act(enemy, this.intentOf(enemy))
    enemy.step++
    enemy.dusty = !!enemy.def.dusty
    enemy.foiled = false
    enemy.before = enemy.hp
    this.changed()
    await this.checkEnd()
  }

  private async act(enemy: Enemy, intent: Intent) {
    switch (intent.kind) {
      case 'attack':
        for (let i = 0; i < intent.hits && this.hero.hp > 0 && enemy.hp > 0; i++) {
          await this.stage.attack(enemy.id, i)
          if (intent.throws) enemy.acorns--
          enemy.under = false // it came up to attack
          if (intent.cleanses) this.cleanse(enemy)
          const hadBlock = this.hero.block > 0
          const through = this.damage(this.hero, intent.damage, 'enemy')
          const blocked = intent.damage - through
          if (this.has('Smoke Screen') && blocked && enemy.hp > 0) {
            this.ignite(enemy, blocked) // not from a card, so it gives no block
            this.use('Smoke Screen')
          }
          if (intent.steals) this.steal(enemy, intent.steals)
          this.changed()
          if (this.has('bubbleWand') && hadBlock && through && this.hero.hp > 0) await this.strike('bubbleWand', RELICS.bubbleWand.amount, [enemy], WAY_BACK)
        }
        if (enemy.hp > 0) enemy.block += intent.block ?? 0
        this.changed()
        return wait(500)
      case 'guard':
        await this.stage.guard(enemy.id)
        enemy.block += intent.block
        return
      case 'puff':
        await this.stage.puff(enemy.id)
        enemy.block += intent.block
        enemy.strength += intent.strength
        return
      case 'heal': {
        const friends = this.livingEnemies()
        await this.stage.tend(enemy.id, friends.map((e) => e.id))
        for (const friend of friends) this.mend(friend, intent.amount)
        return wait(500)
      }
      case 'bathe':
        return this.stage.special(enemy.id)
      case 'sleep':
        await this.stage.special(enemy.id)
        this.sleepy = intent.less
        this.changed()
        return wait(500)
      case 'spore':
        await this.stage.special(enemy.id)
        return this.plant()
      case 'stink':
        await this.stage.special(enemy.id)
        this.stink += intent.amount
        this.changed()
        return wait(500)
      case 'raise':
        return this.stage.special(enemy.id)
      case 'dig':
        await this.stage.special(enemy.id)
        enemy.under = true
        return
      case 'flee':
        // Not alive and not beaten, so nothing that waits for either happens.
        enemy.fled = enemy.gone = true
        enemy.hp = 0
        this.stage.setBurning(enemy.id, false)
        this.changed()
        return this.stage.special(enemy.id)
      case 'eat':
        await this.stage.special(enemy.id)
        if (enemy.def.becomes && enemy.step === enemy.def.pattern.length - 1) await this.become(enemy, [{ ...this.meet(enemy.def.becomes, enemy.place), burn: enemy.burn }])
        return
      case 'gather':
        await this.stage.special(enemy.id)
        enemy.acorns += intent.acorns
        return
      case 'summon':
        return this.summon(intent.helper, intent.count)
    }
  }

  /** Washes away its own Burn and all your block. */
  private cleanse(enemy: Enemy) {
    enemy.burn = 0
    this.stage.setBurning(enemy.id, false)
    this.hero.block = 0
  }

  /** A Spore card shows itself, and then hides somewhere in your draw pile. */
  private async plant() {
    const card: Card = { uid: this.cards.length, def: SPORE, raised: 0 }
    this.cards = [...this.cards, card]
    this.planted = card
    this.sound('draw')
    this.changed()
    await wait(1100)
    this.planted = undefined
    this.drawPile = this.drawPile.toSpliced(Math.floor(Math.random() * (this.drawPile.length + 1)), 0, card)
    this.sound('shuffle')
    this.changed()
    await wait(350)
  }

  private steal(enemy: Enemy, coins: number) {
    this.coins -= coins
    enemy.stolen += coins
    this.onStolen?.(coins)
  }

  /** Helpers fill the empty places. With no place left, nobody comes. */
  private async summon(def: EnemyDef, count: number) {
    const living = this.livingEnemies()
    const helpers = this.places
      .map((_, place) => place)
      .filter((place) => !living.some((e) => e.place === place))
      .slice(0, count)
      .map((place) => this.meet(def, place))
    await Promise.all(helpers.map((helper) => this.stage.arrive(helper)))
    this.enemies = [...living, ...helpers]
    this.welcome(helpers)
  }

  /** The others take the place of this enemy. It is not beaten, so nothing that waits for that happens. */
  private async become(enemy: Enemy, next: Enemy[]) {
    await this.stage.become(enemy.id, next)
    this.enemies = this.enemies.flatMap((e) => (e === enemy ? next : [e]))
    enemy.hp = 0 // for cards that were already on their way to it, and for its own turn
    for (const { id, burn } of next) if (burn) this.stage.setBurning(id, true)
    this.changed()
    this.welcome(next)
  }

  /** The Meadow Slime at half health. Whatever it has left goes to the two small ones. */
  private async split() {
    for (const enemy of this.livingEnemies()) {
      const { hp, maxHp, block, burn, def } = enemy
      if (!def.splits || hp > maxHp / 2) continue
      const half = (left: number) => Math.ceil(left / 2)
      const small = { ...def.splits, hp: half(hp) }
      await this.become(enemy, [1, 2].map((place) => ({ ...this.meet(small, place), block: half(block), burn: half(burn) })))
    }
  }

  /** Returns the damage that got through the block. */
  private damage(unit: Unit, amount: number, by: Hit['by']): number {
    amount = this.received(unit, amount, by)
    if (by === 'enemy' && amount > unit.block && this.has('Soft Landing') && !this.uses['Soft Landing']) {
      unit.block += amountOf('Soft Landing')
      this.use('Soft Landing')
    }
    const blocked = by === 'burn' ? 0 : Math.min(unit.block, amount)
    const dealt = Math.min(unit.hp, amount - blocked)
    unit.block -= blocked
    unit.hp -= dealt
    if (unit === this.hero) this.wounds += dealt
    else if (amount - blocked > this.best.hit) this.best = { hit: amount - blocked, by }
    this.stage.hurt(unit.id, { dealt: amount - blocked, blocked, by })
    const enemy = this.enemies.find((e) => e === unit)
    if (enemy?.acorns && amount - blocked >= DROPS_AT) enemy.acorns--
    return amount - blocked
  }

  /** Every enemy that reached enough Burn explodes, also when it was beaten in the meantime. */
  private async boil() {
    const boiling = this.has('Boiling Point') ? this.enemies.filter((e) => !e.gone && e.burn >= BOILING) : []
    for (const enemy of boiling) {
      await this.strike('Boiling Point', amountOf('Boiling Point'), this.livingEnemies())
      enemy.burn = 0
      this.stage.setBurning(enemy.id, false)
      this.changed()
    }
  }

  /** Jumping Flames: the Burn of beaten enemies goes to the one you aim at. */
  private jump(beaten: Enemy[]) {
    const burn = beaten.reduce((sum, enemy) => sum + enemy.burn, 0)
    const { target } = this
    if (!this.has('Jumping Flames') || !burn || !target) return
    this.ignite(target, burn)
    this.use('Jumping Flames')
  }

  /** Nobody left, except helpers. They leave by themselves. */
  private allBeaten() {
    return !this.livingEnemies().some((e) => !e.def.isHelper)
  }

  private async checkEnd() {
    if (this.isOver()) return
    if (this.hero.hp > 0) await this.boil()
    if (this.hero.hp <= 0) {
      this.phase = 'lost'
      this.sound('lose')
      await this.stage.die('hero')
      this.onEnd?.(false)
      this.settled = true
      this.changed()
      return
    }
    await this.split()
    const won = this.allBeaten()
    if (won) {
      this.phase = 'won'
      for (const helper of this.livingEnemies()) helper.hp = 0
      this.changed()
    }
    const fallen = this.enemies.filter((e) => e.hp <= 0 && !e.gone)
    for (const enemy of fallen) {
      enemy.gone = true
      if (enemy.id === this.aim) this.aim = '' // a helper may take its place later
    }
    if (!won) this.jump(fallen)
    await Promise.all(fallen.map((e) => this.stage.die(e.id)))
    for (const { stolen } of fallen) if (stolen) this.onStolen?.(-stolen)
    if (!won && fallen.length) await this.checkEnd() // the Burn that jumped can make the next one explode
    if (won) {
      await wait(500)
      if (!this.escaped) {
        this.sound('win')
        await this.stage.celebrate()
      }
      this.onEnd?.(true)
      this.settled = true
      this.changed()
    }
  }
}

export function shuffle<T>(items: T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
