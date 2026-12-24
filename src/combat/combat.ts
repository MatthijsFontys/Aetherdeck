import { CARDS, type CardDef, type School, type Situation, type SpellId } from './cards'
import { colorOf, WEAK, type Encounter, type EnemyDef, type Intent } from './enemies'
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
  /** `self` is health you pay for a card. `charge` is the extra zap of Static Charge. */
  by: SpellId | 'burn' | 'enemy' | 'self' | 'charge' | 'relic'
}

/** What the rules need from the battlefield. Awaited calls end when the blow lands. */
export interface Stage {
  start(enemies: Enemy[]): Promise<void>
  /** A helper joins the fight. */
  arrive(enemy: Enemy): Promise<void>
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
/** The Storm Bell rings at every so many cards. */
const BELL_CARDS = 4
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
  /** On their way from the graveyard to the draw pile. */
  shuffling: Card[] = []

  relics: RelicId[] = []
  /** How often each relic did something this fight, so the screen can show it. */
  relicUses: Partial<Record<RelicId, number>> = {}
  /** The magic of the last card you played this fight. */
  lastSchool: School | null = null

  /** Extra mana you get at the start of your next turn. */
  savedMana = 0
  /** Damage that every next card also deals this turn. */
  charge = 0
  /** This turn, for cards that count. */
  private healed = 0
  private lost = 0
  private played = 0
  /** Cards of each kind of magic you played this turn. Counts from the click, because the next card may get cheaper. */
  private playedOf: Partial<Record<School, number>> = {}

  /** The last animation is done, so the result can be shown. */
  settled = false

  /** Called once when the last enemy is gone, before the result is shown. */
  onWon?: () => void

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
    const canChoose = this.phase !== 'intro' && this.livingEnemies().length > 1
    this.stage.aim(canChoose ? this.target!.id : null)
    if (this.phase !== 'intro') this.stage.show(this.livingEnemies())
    this.version++
    this.listeners.forEach((l) => l())
  }

  async start({ name, enemies, places }: Encounter, deck: SpellId[], relics: RelicId[] = [], { lostHealth = 0, wound = 0 } = {}) {
    const maxHp = HERO_HEALTH - lostHealth
    this.phase = 'intro'
    this.settled = false
    this.turn = 0
    this.mana = 0
    this.savedMana = 0
    this.charge = 0
    this.relics = relics
    this.relicUses = {}
    this.lastSchool = null
    this.hero = { id: 'hero', name: 'Mage', hp: Math.max(1, maxHp - wound), maxHp, block: 0, burn: 0, strength: 0 }
    this.foe = name
    this.places = places
    this.enemies = enemies.map((def, place) => this.meet(def, place))
    this.aim = ''
    this.cards = deck.map((id, uid) => ({ uid, def: CARDS[id], raised: 0 }))
    this.drawPile = shuffle(this.cards)
    this.hand = []
    this.playing = []
    this.discardPile = []
    this.shuffling = []
    this.changed()
    await this.stage.start(this.enemies)
    await this.startTurn()
  }

  private meet(def: EnemyDef, place: number): Enemy {
    return { id: `enemy${place}`, name: def.name, hp: def.hp, maxHp: def.hp, block: 0, burn: 0, strength: 0, def, step: 0, place, x: this.places[place], before: def.hp, gone: false }
  }

  /** The enemy that your next card hits. */
  get target(): Enemy | undefined {
    const living = this.livingEnemies()
    return living.find((e) => e.id === this.aim) ?? living[0]
  }

  hoverOver(enemy: Enemy | null) {
    this.stage.hover(enemy && enemy.id)
  }

  aimAt(enemy: Enemy) {
    this.aim = enemy.id
    this.changed()
  }

  /** What a card costs right now. */
  costOf({ def, raised }: Card) {
    const discount = def.discountPer ? Math.floor(this.lost / def.discountPer) : 0
    return Math.max(0, def.cost + raised - discount - (this.isPure(def) ? RELICS.pureCrystal.amount : 0))
  }

  /** The third card of the same magic this turn, with the Pure Crystal. */
  private isPure({ school }: CardDef) {
    return this.has('pureCrystal') && this.playedOf[school] === 2
  }

  has(relic: RelicId) {
    return this.relics.includes(relic)
  }

  /** How far the Storm Bell is this turn, from 0 to 3 cards. */
  get bellCount() {
    return this.played % BELL_CARDS
  }

  private use(relic: RelicId) {
    this.relicUses = { ...this.relicUses, [relic]: (this.relicUses[relic] ?? 0) + 1 }
    this.sound('relic')
    this.changed()
  }

  /** A relic that hits enemies by itself, just after the blow before it. */
  private async strike(relic: RelicId, amount: number, targets: Enemy[], pause = 220) {
    if (!targets.length) return
    this.changed()
    await wait(pause)
    this.use(relic)
    for (const target of targets) this.damage(target, amount, 'relic')
    this.changed()
  }

  canPlay(card: Card) {
    return this.phase === 'player' && this.hand.includes(card) && this.costOf(card) <= this.mana
  }

  play(card: Card): boolean {
    if (!this.canPlay(card)) return false
    this.mana -= this.costOf(card)
    if (this.isPure(card.def)) this.use('pureCrystal')
    this.playedOf[card.def.school] = (this.playedOf[card.def.school] ?? 0) + 1
    this.hand = this.hand.filter((c) => c !== card)
    this.playing = [...this.playing, card]
    this.changed()
    const { target } = this // so a card still hits the enemy you chose when you clicked it
    void this.enqueue(() => this.resolve(card, target))
    return true
  }

  async endTurn() {
    if (this.phase !== 'player') return
    this.phase = 'enemy'
    this.changed()
    await this.queue
    if (this.isOver()) return

    this.discardPile = [...this.discardPile, ...this.hand.filter((c) => !c.def.stays)]
    this.hand = this.hand.filter((c) => c.def.stays)
    if (this.has('crackedHourglass') && this.mana) {
      const kept = Math.min(this.mana, RELICS.crackedHourglass.amount)
      this.mana -= kept
      this.savedMana += kept
      this.use('crackedHourglass')
    }
    this.changed()
    await wait(450)

    const moonlight = Math.floor(this.hero.block * RELICS.moonPendant.amount)
    if (this.has('moonPendant') && moonlight) {
      await this.strike('moonPendant', moonlight, [this.target!])
      await wait(450)
      await this.checkEnd()
      if (this.isOver()) return
    }

    for (const enemy of this.livingEnemies()) {
      await this.enemyTurn(enemy)
      if (this.isOver()) return
    }
    await wait(250)
    await this.startTurn()
  }

  intentOf(enemy: Enemy): Intent {
    const left = this.livingEnemies().length
    const pattern = (left === 1 && enemy.def.alone) || enemy.def.pattern
    const intent = pattern[enemy.step % pattern.length]
    if (intent.kind !== 'attack') return intent
    const damage = intent.choir?.[left - 1] ?? intent.damage
    return { ...intent, damage: damage + enemy.strength }
  }

  /** Damage a card in your hand would do now, or null if that is just what the card says. */
  damageNow({ def }: Card): number | null {
    const { target } = this
    if (!target || !def.damage) return null
    const full = typeof def.damage === 'function' ? def.damage(this.situation(target, this.played + this.playing.length + 1)) : def.damage
    const amount = this.weakened(target, full, def.id)
    return typeof def.damage === 'function' || amount !== full ? amount : null
  }

  /** What is left of the damage when the enemy has the colour of the magic. */
  weakened(unit: Unit, amount: number, by: Hit['by']): number {
    const enemy = this.enemies.find((e) => e === unit)
    const school = by === 'burn' ? 'fire' : by === 'charge' ? CARDS.staticCharge.school : by in CARDS ? CARDS[by as SpellId].school : null
    if (!amount || !school || !enemy || colorOf(enemy) !== school) return amount
    return Math.max(1, Math.round(amount * WEAK))
  }

  private situation(target: Unit, played: number): Situation {
    const { hp, maxHp, block } = this.hero
    return { burn: target.burn, block, missingHp: maxHp - hp, healed: this.healed, played }
  }

  livingEnemies() {
    return this.enemies.filter((e) => e.hp > 0)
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
    this.hero.block = 0
    this.mana = this.maxMana + this.savedMana
    this.savedMana = 0
    this.charge = 0
    this.healed = 0
    this.lost = 0
    for (const card of this.cards) card.raised = 0
    this.played = 0
    this.playedOf = {}
    this.phase = 'player'
    this.sound('turn')
    this.changed()
    await this.enqueue(() => this.draw(HAND_SIZE))
  }

  private async draw(count: number) {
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

  private async resolve(card: Card, aimed?: Enemy) {
    const { def } = card
    if (!this.isOver()) {
      this.played++
      const { charge } = this // before the card itself, so Static Charge does not zap for its own card
      const single = () => (aimed && aimed.hp > 0 ? aimed : this.target)
      const targets = def.target === 'all' ? this.livingEnemies() : def.target === 'enemy' ? [single()].filter((e) => !!e) : []
      const amounts = targets.map((target) => (typeof def.damage === 'function' ? def.damage(this.situation(target, this.played)) : (def.damage ?? 0)))
      await this.stage.cast(def.id, targets.map((t) => t.id), Math.max(0, ...targets.map((t, i) => this.weakened(t, amounts[i], def.id))))
      this.affectHero(def)
      if (this.hero.hp > 0) {
        targets.forEach((target, i) => this.affectEnemy(def, target, amounts[i]))
        const next = single()
        if (charge && next) {
          this.changed()
          await wait(140)
          this.damage(next, charge, 'charge')
        }
        const burned = this.burnFrom(def) ? targets.filter((target) => target.hp > 0) : []
        if (this.has('phoenixFeather') && burned.length) {
          this.changed()
          await wait(220)
          this.use('phoenixFeather')
          for (const target of burned) this.damage(target, target.burn, 'burn')
        }
        if (this.has('prism') && this.lastSchool && this.lastSchool !== def.school) await this.strike('prism', RELICS.prism.amount, this.livingEnemies())
        if (this.has('stormBell') && this.bellCount === 0) await this.strike('stormBell', RELICS.stormBell.amount, this.livingEnemies())
      }
      this.lastSchool = def.school
    }
    this.playing = this.playing.filter((c) => c !== card)
    this.changed()
    await this.checkEnd()
    if (def.draw && !this.isOver()) await this.draw(def.draw)
    if (def.returns && !this.isOver() && this.hand.length < MAX_HAND) {
      card.raised++
      this.hand = [...this.hand, card]
      this.sound('draw')
    } else this.discardPile = [...this.discardPile, card]
    this.changed()
  }

  private affectHero(def: CardDef) {
    const { hero } = this
    if (def.pay) {
      const dealt = Math.min(hero.hp, def.pay)
      hero.hp -= dealt
      this.lost += dealt
      this.stage.hurt('hero', { dealt, blocked: 0, by: 'self' })
      if (!hero.hp) return
      if (this.has('bloodRuby')) {
        hero.block += RELICS.bloodRuby.amount
        this.use('bloodRuby')
      }
    }
    this.mana += def.mana ?? 0
    this.savedMana += def.nextMana ?? 0
    this.charge += def.charge ?? 0
    hero.block += def.block ?? 0
    if (def.heal) this.heal(def.heal)
    if (def.uses === 'block') hero.block = 0
  }

  /** Burn that a card applies to everyone it hits. */
  private burnFrom(def: CardDef) {
    const ember = this.has('bottledEmber') && def.school === 'storm' && def.damage ? RELICS.bottledEmber.amount : 0
    return (def.burn ?? 0) + ember
  }

  private affectEnemy(def: CardDef, target: Enemy, amount: number) {
    if (def.uses === 'burn') target.burn = 0
    if (amount) {
      const dealt = this.damage(target, amount, def.id)
      if (def.drain && dealt) this.heal(dealt)
    }
    if (target.hp > 0) {
      target.burn += this.burnFrom(def)
      if (def.doubleBurn) target.burn *= 2
    }
    this.stage.setBurning(target.id, target.burn > 0 && target.hp > 0)
  }

  private heal(amount: number) {
    const { hero } = this
    const extra = Math.max(0, hero.hp + amount - hero.maxHp)
    this.healed += amount
    hero.hp += amount - extra
    this.stage.heal('hero', amount)
    if (extra && this.has('overflowingChalice')) {
      hero.block += extra
      this.use('overflowingChalice')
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
      // Burn ignores block and gets one weaker every turn.
      this.damage(enemy, enemy.burn, 'burn')
      enemy.burn--
      if (!enemy.burn) this.stage.setBurning(enemy.id, false)
      this.changed()
      await wait(550)
      await this.checkEnd()
      if (enemy.hp <= 0) return
    }

    const intent = this.intentOf(enemy)
    if (intent.kind === 'attack') {
      for (let i = 0; i < intent.hits && this.hero.hp > 0 && enemy.hp > 0; i++) {
        await this.stage.attack(enemy.id, i)
        const hadBlock = this.hero.block > 0
        const through = this.damage(this.hero, intent.damage, 'enemy')
        this.changed()
        if (this.has('bubbleWand') && hadBlock && through && this.hero.hp > 0) await this.strike('bubbleWand', RELICS.bubbleWand.amount, [enemy], WAY_BACK)
      }
      if (enemy.hp > 0) enemy.block += intent.block ?? 0
      this.changed()
      await wait(500)
    } else if (intent.kind === 'guard') {
      await this.stage.guard(enemy.id)
      enemy.block += intent.block
    } else if (intent.kind === 'heal') {
      const friends = this.livingEnemies()
      await this.stage.tend(enemy.id, friends.map((e) => e.id))
      for (const friend of friends) this.mend(friend, intent.amount)
      await wait(500)
    } else if (intent.kind === 'summon') {
      await this.summon(intent.helper, intent.count)
    } else {
      await this.stage.puff(enemy.id)
      enemy.block += intent.block
      enemy.strength += intent.strength
    }
    enemy.step++
    enemy.before = enemy.hp
    this.changed()
    await this.checkEnd()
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
  }

  /** Returns the damage that got through the block. */
  private damage(unit: Unit, amount: number, by: Hit['by']): number {
    amount = this.weakened(unit, amount, by)
    const blocked = by === 'burn' ? 0 : Math.min(unit.block, amount)
    const dealt = Math.min(unit.hp, amount - blocked)
    unit.block -= blocked
    unit.hp -= dealt
    this.stage.hurt(unit.id, { dealt: amount - blocked, blocked, by })
    return amount - blocked
  }

  private async checkEnd() {
    if (this.isOver()) return
    if (this.hero.hp <= 0) {
      this.phase = 'lost'
      this.sound('lose')
      await this.stage.die('hero')
      this.settled = true
      this.changed()
      return
    }
    const won = !this.livingEnemies().some((e) => !e.def.isHelper)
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
    await Promise.all(fallen.map((e) => this.stage.die(e.id)))
    if (won) {
      await wait(500)
      this.sound('win')
      await this.stage.celebrate()
      this.onWon?.()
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
