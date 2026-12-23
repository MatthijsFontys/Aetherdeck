import { CARDS, STARTER_DECK, type CardDef, type SpellId } from './cards'
import type { EnemyDef, Intent } from './enemies'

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
}

export interface Card {
  uid: number
  def: CardDef
}

export type Phase = 'intro' | 'player' | 'enemy' | 'won' | 'lost'

export interface Hit {
  dealt: number
  blocked: number
  by: SpellId | 'burn' | 'enemy'
}

/** What the rules need from the battlefield. Awaited calls end when the blow lands. */
export interface Stage {
  start(enemyIds: string[]): Promise<void>
  cast(spell: SpellId, targetIds: string[]): Promise<void>
  attack(enemyId: string): Promise<void>
  puff(enemyId: string): Promise<void>
  hurt(unitId: string, hit: Hit): void
  setBurning(unitId: string, burning: boolean): void
  die(unitId: string): Promise<void>
  celebrate(): Promise<void>
}

export type Sound = 'draw' | 'shuffle' | 'turn' | 'win' | 'lose'

const HAND_SIZE = 5
const MAX_HAND = 9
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
  cards: Card[] = []
  drawPile: Card[] = []
  hand: Card[] = []
  playing: Card[] = []
  discardPile: Card[] = []
  /** On their way from the graveyard to the draw pile. */
  shuffling: Card[] = []

  /** The last animation is done, so the result can be shown. */
  settled = false

  /** Called once when the last enemy is gone, before the result is shown. */
  onWon?: () => void

  /** Goes up on every change, so React knows when to render. */
  version = 0
  private listeners = new Set<() => void>()
  /** Dealing and played cards happen one by one, even when cards are clicked quickly. */
  private queue: Promise<void> = Promise.resolve()

  constructor(
    private stage: Stage,
    private sound: (name: Sound) => void,
  ) {}

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => void this.listeners.delete(listener)
  }

  private changed() {
    this.version++
    this.listeners.forEach((l) => l())
  }

  async start(defs: EnemyDef[]) {
    this.phase = 'intro'
    this.settled = false
    this.turn = 0
    this.mana = 0
    this.hero = { id: 'hero', name: 'Mage', hp: 60, maxHp: 60, block: 0, burn: 0, strength: 0 }
    this.enemies = defs.map((def, i) => ({
      id: `enemy${i}`, name: def.name, hp: def.hp, maxHp: def.hp, block: 0, burn: 0, strength: 0, def, step: 0,
    }))
    this.cards = STARTER_DECK.map((id, uid) => ({ uid, def: CARDS[id] }))
    this.drawPile = shuffle(this.cards)
    this.hand = []
    this.playing = []
    this.discardPile = []
    this.shuffling = []
    this.changed()
    await this.stage.start(this.enemies.map((e) => e.id))
    await this.startTurn()
  }

  canPlay(card: Card) {
    return this.phase === 'player' && this.hand.includes(card) && card.def.cost <= this.mana
  }

  play(card: Card): boolean {
    if (!this.canPlay(card)) return false
    this.mana -= card.def.cost
    this.hand = this.hand.filter((c) => c !== card)
    this.playing = [...this.playing, card]
    this.changed()
    this.queue = this.queue.then(() => this.resolve(card))
    return true
  }

  async endTurn() {
    if (this.phase !== 'player') return
    this.phase = 'enemy'
    this.changed()
    await this.queue
    if (this.isOver()) return

    this.discardPile = [...this.discardPile, ...this.hand]
    this.hand = []
    this.changed()
    await wait(450)

    for (const enemy of this.livingEnemies()) {
      await this.enemyTurn(enemy)
      if (this.isOver()) return
    }
    await wait(250)
    await this.startTurn()
  }

  intentOf(enemy: Enemy): Intent {
    const intent = enemy.def.pattern[enemy.step % enemy.def.pattern.length]
    return intent.kind === 'attack' ? { ...intent, damage: intent.damage + enemy.strength } : intent
  }

  livingEnemies() {
    return this.enemies.filter((e) => e.hp > 0)
  }

  private isOver() {
    return this.phase === 'won' || this.phase === 'lost'
  }

  private async startTurn() {
    this.turn++
    this.hero.block = 0
    this.mana = this.maxMana
    this.phase = 'player'
    this.sound('turn')
    this.changed()
    this.queue = this.queue.then(() => this.draw(HAND_SIZE))
    await this.queue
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

  private async resolve(card: Card) {
    const { def } = card
    if (!this.isOver()) {
      const living = this.livingEnemies()
      const targets = def.target === 'all' ? living : def.target === 'enemy' ? living.slice(0, 1) : []
      await this.stage.cast(def.id, targets.map((t) => t.id))
      if (def.block) this.hero.block += def.block
      for (const target of targets) {
        if (def.damage) this.damage(target, def.damage, def.id)
        if (def.burn && target.hp > 0) {
          target.burn += def.burn
          this.stage.setBurning(target.id, true)
        }
      }
    }
    this.playing = this.playing.filter((c) => c !== card)
    this.changed()
    await this.checkEnd()
    if (def.draw && !this.isOver()) await this.draw(def.draw)
    this.discardPile = [...this.discardPile, card]
    this.changed()
  }

  private async enemyTurn(enemy: Enemy) {
    enemy.block = 0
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
      for (let i = 0; i < intent.hits && this.hero.hp > 0; i++) {
        await this.stage.attack(enemy.id)
        this.damage(this.hero, intent.damage, 'enemy')
        this.changed()
      }
      await wait(500)
    } else {
      await this.stage.puff(enemy.id)
      enemy.block += intent.block
      enemy.strength += intent.strength
    }
    enemy.step++
    this.changed()
    await this.checkEnd()
  }

  private damage(unit: Unit, amount: number, by: Hit['by']) {
    const blocked = by === 'burn' ? 0 : Math.min(unit.block, amount)
    const dealt = Math.min(unit.hp, amount - blocked)
    unit.block -= blocked
    unit.hp -= dealt
    this.stage.hurt(unit.id, { dealt: amount - blocked, blocked, by })
  }

  private async checkEnd() {
    if (this.isOver()) return
    if (this.hero.hp <= 0) {
      this.phase = 'lost'
      this.sound('lose')
      await this.stage.die('hero')
      this.settled = true
      this.changed()
    } else if (!this.livingEnemies().length) {
      this.phase = 'won'
      await Promise.all(this.enemies.map((e) => this.stage.die(e.id)))
      this.sound('win')
      await this.stage.celebrate()
      this.onWon?.()
      this.settled = true
      this.changed()
    }
  }
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
