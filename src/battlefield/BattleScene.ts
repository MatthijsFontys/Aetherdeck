import Phaser from 'phaser'
import { scenery } from '../art/scenery'
import type { SpellId } from '../combat/cards'
import type { Enemy, Hit, Stage } from '../combat/combat'
import { sfx } from '../sfx'
import { Character } from './Character'
import { LOOKS } from './foes'
import type { Look } from './foes/look'
import { bringMageToLife } from './mage'
import { letTheWindBlow, mageWins } from './mage-wins'
import { SPELLS, zap } from './spells'

export const STAGE_W = 1280
export const STAGE_H = 720
/** The canvas has more pixels than the stage has units, so art stays sharp on big screens. */
export const PIXELS = 1.5

export const GROUND = 484
/** Where the mage stands after a win: left of the panel with the rewards, so you can still see him. */
const VICTORY_X = 148
export type Point = { x: number; y: number }
type TweenConfig = Phaser.Types.Tweens.TweenBuilderConfig

export class BattleScene extends Phaser.Scene implements Stage {
  readonly ready: Promise<void>
  private markReady!: () => void
  hero!: Character
  /** The beaten mage on one knee. Takes the place of the hero when he loses. */
  private kneeling!: Character
  /** The mage after a win. Takes the place of the hero. */
  victory!: Character
  /** The magic circle under the victorious mage, and the sparks that rise from it. */
  private aura!: { circle: Phaser.GameObjects.Container; motes: Phaser.GameObjects.Particles.ParticleEmitter }
  /** The enemies in this fight, by id. */
  private foes = new Map<string, { character: Character; look: Look }>()
  /** Every character that was ever needed, so the next fight can use it again. */
  private wardrobe = new Map<string, Character>()
  private flames = new Map<string, Phaser.GameObjects.Particles.ParticleEmitter>()
  /** Lies on the grass under the enemy you aim at. */
  private aimRing!: Phaser.GameObjects.Ellipse
  private hoverRing!: Phaser.GameObjects.Ellipse
  private hovered?: Character
  private sign!: Phaser.GameObjects.Image
  private flashScreen!: Phaser.GameObjects.Rectangle

  constructor() {
    super('battle')
    this.ready = new Promise((done) => (this.markReady = done))
  }

  create() {
    this.cameras.main.setZoom(PIXELS).centerOn(STAGE_W / 2, STAGE_H / 2)
    this.buildScenery()
    // Made before the characters, so it is drawn behind them.
    this.hoverRing = this.add.ellipse(0, GROUND, 100, 20, 0xffffff, 0.35).setStrokeStyle(4, 0xffffff).setVisible(false)
    this.aimRing = this.add.ellipse(0, GROUND, 100, 20, 0xfff3a8, 0.5).setStrokeStyle(5, 0xffa826).setVisible(false)
    this.tweens.add({ targets: this.aimRing, alpha: 0.75, duration: 800, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
    this.hero = this.buildHero()
    this.kneeling = this.buildKneelingHero()
    this.aura = this.buildAura()
    this.victory = this.buildVictoriousHero()
    this.showVictory(false)
    this.flashScreen = this.add.rectangle(STAGE_W / 2, STAGE_H / 2, STAGE_W + 100, STAGE_H + 100, 0xffffff).setAlpha(0).setDepth(90)
    this.markReady()
  }

  update() {
    // Shadows follow whoever walks, jumps or glides.
    for (const character of [this.hero, this.victory, ...[...this.foes.values()].map((foe) => foe.character)]) character.shadow.x = character.x + character.act.x
  }

  // ---------------------------------------------------------------- building

  private buildScenery() {
    for (const { name, x, y, w, h } of scenery) {
      const front = name === 'bushL' || name === 'bushR'
      // Full-width layers stick out a little, so screen shake never shows an edge.
      const spare = w === STAGE_W ? 24 : 0
      const image = this.add
        .image(x + w / 2, y + h + (name === 'ground' ? spare : 0), `scenery.${name}`)
        .setOrigin(0.5, 1)
        .setDisplaySize(w + spare * 2, h + spare)
        .setDepth(front ? 60 : 0)
      const loop = (props: Partial<TweenConfig>) =>
        this.tweens.add({ targets: image, ease: 'Sine.inOut', yoyo: true, repeat: -1, ...props } as TweenConfig)
      if (name === 'sign') this.sign = image
      if (name.startsWith('cloud')) loop({ x: image.x + 70, duration: 24000 })
      if (name.startsWith('tree')) loop({ rotation: { from: -0.008, to: 0.012 }, duration: 3800 + (x < 0 ? 0 : 500) })
      if (name.startsWith('bush')) loop({ scaleY: image.scaleY * 1.025, duration: 2400 + Math.abs(x) * 0.5 })
    }
    this.add
      .particles(0, 0, 'petal', {
        x: { min: -100, max: STAGE_W },
        y: 30,
        lifespan: 11000,
        speedX: { min: 18, max: 46 },
        speedY: { min: 34, max: 58 },
        rotate: { start: 0, end: 420 },
        scale: { min: 0.25, max: 0.45 },
        alpha: { start: 0.9, end: 0 },
        frequency: 1100,
        advance: 9000,
      })
      .setDepth(55)
  }

  private buildHero() {
    const hero = new Character(this, 'mage', 380, GROUND, 0.276, 140)
    bringMageToLife(this, hero)
    return hero
  }

  private buildKneelingHero() {
    const mage = new Character(this, 'mageKneeling', 380, GROUND, 0.276, 90)
    this.tweens.add({ targets: mage.idle, scaleY: 1.014, duration: 1500, ease: 'Sine.inOut', yoyo: true, repeat: -1 }) // heavy breathing
    mage.sway('cape', -0.008, 0.012, 2600)
    mage.sway('hatTip', -0.03, 0.04, 2300)
    mage.show(false)
    return mage
  }

  private buildAura() {
    const [x, y] = [VICTORY_X, GROUND]
    const sigil = this.add.image(0, 0, 'sigil').setScale(0.6)
    const circle = this.add.container(x, y, [sigil])
    this.tweens.add({ targets: sigil, rotation: Math.PI * 2, duration: 14000, repeat: -1 })
    const motes = this.add
      .particles(x, y, 'spark', {
        x: { min: -120, max: 120 },
        y: { min: -20, max: 10 },
        speedY: { min: -260, max: -120 },
        speedX: { min: -70, max: -10 },
        scale: { start: 0.32, end: 0 },
        tint: [0xffffff, 0xe3c8ff, 0xb9dcff, 0xffe39a],
        lifespan: { min: 800, max: 1400 },
        frequency: 45,
        emitting: false,
      })
      .setDepth(51)
    return { circle, motes }
  }

  private buildVictoriousHero() {
    const mage = new Character(this, 'mageVictory', VICTORY_X, GROUND, 0.276, 140)
    letTheWindBlow(this, mage)
    return mage
  }

  /** Swaps the hero for the victorious mage. The circle stays closed until `openCircle`. */
  showVictory(visible: boolean) {
    const { circle, motes } = this.aura
    this.tweens.killTweensOf(circle)
    circle.setVisible(false)
    motes.stop(true)
    this.hero.show(!visible)
    this.victory.reset()
    this.victory.show(visible)
  }

  /** Puts the right character on the place of this enemy. */
  private enter(enemy: Enemy) {
    const { id, def, x } = enemy
    const look: Look = LOOKS[def.look]
    const key = `${id}.${def.look}`
    let character = this.wardrobe.get(key)
    if (!character) {
      character = new Character(this, look.rig, x, GROUND, look.scale, look.middle)
      character.shadow.setDisplaySize(look.width * 0.9, 24)
      look.live(this, character)
      character.blink()
      this.wardrobe.set(key, character)
    }
    this.foes.get(id)?.character.show(false)
    this.foes.set(id, { character, look })
    character.moveTo(x)
    character.reset()
    this.show([enemy])
    // The signpost makes room for a foe that stands in front of it.
    if (x < this.sign.x + this.sign.displayWidth / 2) this.tweens.add({ targets: this.sign, alpha: 0, duration: 300 })
    this.setBurning(id, false)
    return character
  }

  // ---------------------------------------------------------------- called by the combat rules

  async start(enemies: Enemy[]) {
    this.kneeling.show(false)
    this.showVictory(false)
    this.hero.reset()
    this.tweens.killTweensOf(this.hero.joints.staffArm)
    this.hero.joints.staffArm.setRotation(0)
    this.hero.act.x = -450
    for (const id of this.foes.keys()) this.setBurning(id, false)
    for (const { character } of this.foes.values()) character.show(false)
    this.foes.clear()
    this.tweens.killTweensOf(this.sign)
    this.sign.setAlpha(1)
    const landings = enemies.map((enemy, i) => this.land(enemy, 250 + i * 150))
    await Promise.all([this.tween({ targets: this.hero.act, x: 0, duration: 750, ease: 'Back.out' }), ...landings])
  }

  private land(enemy: Enemy, delay: number) {
    const foe = this.enter(enemy)
    const { enter } = LOOKS[enemy.def.look] as Look
    if (enter) return enter(this, foe, delay)
    foe.act.y = -610
    return this.tween({ targets: foe.act, y: 0, duration: 900, delay, ease: 'Bounce.out' })
  }

  async arrive(enemy: Enemy) {
    sfx('puff')
    await this.land(enemy, Phaser.Math.Between(0, 160))
  }

  async become(enemyId: string, next: Enemy[]) {
    const { character, look } = this.foes.get(enemyId)!
    const appear = () => {
      this.setBurning(enemyId, false)
      character.show(false)
      this.foes.delete(enemyId)
      return next.map((enemy) => this.enter(enemy))
    }
    await look.become!(this, character, appear)
  }

  cast(spell: SpellId, targetIds: string[], damage: number) {
    return SPELLS[spell](this, targetIds.map((id) => this.foe(id)), damage)
  }

  aim(enemyId: string | null) {
    this.circle(this.aimRing, enemyId)
  }

  hover(enemyId: string | null) {
    this.circle(this.hoverRing, enemyId)
    const grow = (foe: Character | undefined, scale: number) => {
      if (!foe) return
      this.tweens.killTweensOf(foe.root) // only hovering moves the root, so this stops nothing else
      this.tweens.add({ targets: foe.root, scale, duration: 130, ease: 'Quad.out' })
    }
    grow(this.hovered, 1)
    this.hovered = enemyId ? this.foes.get(enemyId)?.character : undefined
    grow(this.hovered, 1.07)
  }

  /** Lays a ring on the grass around the feet of a foe. */
  private circle(ring: Phaser.GameObjects.Ellipse, enemyId: string | null) {
    const foe = enemyId && this.foes.get(enemyId)
    if (!foe) return void ring.setVisible(false)
    const width = 40 + foe.look.width * 0.85
    ring.setSize(width, width * 0.24).setPosition(foe.character.x, GROUND).setVisible(true)
  }

  show(enemies: Enemy[]) {
    for (const enemy of enemies) {
      const { character, look } = this.foes.get(enemy.id) ?? {}
      const now = look?.state?.of(enemy)
      if (!character || now === undefined || now === character.state) continue
      const before = character.state
      character.state = now
      look!.state!.show(this, character, now, before)
    }
  }

  async attack(enemyId: string, blow: number) {
    const { character, look } = this.foes.get(enemyId)!
    // In a combo, the next jab starts while the foe is still flying back.
    this.tweens.killTweensOf(character.act)
    await look.attack!(this, character, blow)
  }

  async guard(enemyId: string) {
    const { character: foe, look } = this.foes.get(enemyId)!
    if (look.guard) return look.guard(this, foe)
    this.shine(foe)
    await this.tween({ targets: foe.act, scaleX: 1.07, scaleY: 0.92, duration: 190, ease: 'Quad.out' })
    await this.tween({ targets: foe.act, scaleX: 1, scaleY: 1, duration: 380, ease: 'Back.out' })
  }

  /** The light of new block. */
  shine({ center }: Character) {
    sfx('shield')
    this.ring(center, 0xbfe6ff, 1.6)
    this.burst('spark', center, 12, { tint: 0xbfe6ff, speed: { min: 60, max: 220 }, lifespan: 700 })
  }

  async puff(enemyId: string) {
    const { character: foe, look } = this.foes.get(enemyId)!
    if (look.puff) return look.puff(this, foe)
    sfx('puff')
    await this.tween({ targets: foe.act, scaleX: 0.86, scaleY: 0.8, duration: 260, ease: 'Quad.out' })
    this.ring(foe.center, 0xc9b6ff, 1.5)
    this.burst('bubble', foe.center, 14, { speed: { min: 60, max: 240 }, gravityY: -140, scale: { start: 0.55, end: 0.1 }, lifespan: 1000 })
    this.floatText(foe.center, 'Puffed up!', '#ff8f7d', 32)
    await this.tween({ targets: foe.act, scaleX: 1.3, scaleY: 1.3, duration: 260, ease: 'Back.out' })
    await this.tween({ targets: foe.act, scaleX: 1, scaleY: 1, duration: 420, ease: 'Bounce.out' })
  }

  async tend(enemyId: string, friendIds: string[]) {
    const { character, look } = this.foes.get(enemyId)!
    await look.tend?.(this, character, friendIds.map((id) => this.foe(id)))
  }

  async special(enemyId: string) {
    const { character, look } = this.foes.get(enemyId)!
    await look.special!(this, character)
  }

  hurt(unitId: string, { dealt, blocked, by }: Hit) {
    const isHero = unitId === 'hero'
    const unit = isHero ? this.hero : this.foe(unitId)
    if (by === 'charge') zap(this, unit.center)
    if (by === 'relic') this.burst('spark', unit.center, 12, { tint: 0xffe27a, speed: { min: 140, max: 340 } })
    if (blocked) {
      this.floatText({ x: unit.center.x - 34, y: unit.center.y - 20 }, dealt ? `-${blocked}` : 'Blocked!', '#a9dcff', 30)
      this.burst('spark', unit.center, 8, { tint: 0xbfe6ff, speed: { min: 120, max: 300 } })
      if (!dealt) sfx('blocked')
    }
    if (!dealt) return

    unit.flash()
    unit.wince()
    const color = by === 'burn' ? '#ffb03a' : by === 'self' ? '#d79bff' : by === 'stink' ? '#d8f25a' : by === 'charge' || by === 'relic' ? '#ffe27a' : isHero ? '#ff6b6b' : '#ffffff'
    // Next to the number of the card, which is often still there.
    const aside = by === 'relic' ? 46 : by === 'burn' ? -46 : 0
    this.floatText({ x: unit.center.x + aside, y: unit.center.y }, `${dealt}`, color, 40 + Math.min(dealt, 40) * 1.6)
    if (by === 'burn') {
      sfx('burn')
      return
    }
    if (isHero) sfx('hurt')
    if (by === 'self' || by === 'stink') return // nobody hits him
    const force = Math.min(dealt, 40)
    this.cameras.main.shake(140 + force * 8, 0.0025 + force * 0.0004)
    const push = isHero ? -1 : 1
    // The foe may still be flying back from its own attack, so only the unit that was hit moves.
    this.tweens.killTweensOf(unit.act)
    unit.act.setPosition(0, 0).setRotation(0)
    this.tweens.chain({
      targets: unit.act,
      tweens: [
        { x: push * (12 + force * 1.4), rotation: push * 0.12, scaleX: 0.88, scaleY: 1.1, duration: 80, ease: 'Quad.out' },
        { x: 0, rotation: 0, scaleX: 1, scaleY: 1, duration: 480, ease: 'Elastic.out' },
      ],
    })
  }

  heal(unitId: string, amount: number) {
    const unit = unitId === 'hero' ? this.hero : this.foe(unitId)
    this.foes.get(unitId)?.look.healed?.(this, unit)
    sfx('heal')
    this.floatText({ x: unit.center.x + 40, y: unit.center.y - 10 }, `+${amount}`, '#8dffb0', 38)
    this.burst('spark', { x: unit.x, y: unit.y - 50 }, 16, { x: { min: -70, max: 70 }, speed: 0, speedY: { min: -190, max: -80 }, tint: [0x9dffc8, 0xeafff2], scale: { start: 0.55, end: 0 }, lifespan: 900 })
  }

  setBurning(unitId: string, burning: boolean) {
    let fire = this.flames.get(unitId)
    if (!fire) {
      // Only a hint: the burn icon already tells the story.
      fire = this.add
        .particles(0, 0, 'flame', {
          x: { min: -74, max: 74 },
          y: { min: -20, max: 24 },
          speedY: { min: -45, max: -25 },
          rotate: { min: -14, max: 14 },
          scale: { start: 0.28, end: 0.05 },
          alpha: { start: 0.7, end: 0 },
          lifespan: { min: 600, max: 900 },
          frequency: 550,
          emitting: false,
        })
        .setDepth(40)
      this.flames.set(unitId, fire)
    }
    if (!burning) return void fire.stop()
    const { character, look } = this.foes.get(unitId)!
    fire.setPosition(character.x, GROUND - Math.min(70, look.height * 0.3)).setScale(look.width / 150)
    fire.start()
  }

  async die(unitId: string) {
    if (unitId === 'hero') return this.fallToOneKnee()
    const { character: foe, look } = this.foes.get(unitId)!
    const { texture, tint } = look.remains
    const size = Math.min(1, look.height / 236)
    this.setBurning(unitId, false)
    this.tweens.killTweensOf(foe.act)
    foe.setFace('hurt')
    await this.tween({ targets: foe.act, scaleX: 1.35, scaleY: 1.35, rotation: 0.2, duration: 420, ease: 'Back.in' })
    sfx('pop')
    foe.show(false)
    this.ring(foe.center, 0xffffff, 1.9 * size)
    this.burst(texture, foe.center, Math.round(26 * size), { tint: tint ?? 0xffffff, speed: { min: 80, max: 420 }, gravityY: -60, rotate: { min: -70, max: 70 }, scale: { start: 0.8, end: 0.1 }, lifespan: 1300 })
    this.burst('star', foe.center, 12, { speed: { min: 160, max: 420 }, gravityY: 700, scale: { start: 0.55, end: 0.2 }, lifespan: 1200, rotate: { start: 0, end: 360 } })
    await look.beaten?.(this, foe, foe.state)
  }

  /** The staff goes down, the crystal goes out and the mage bows his head. */
  private async fallToOneKnee() {
    const { hero, kneeling } = this
    this.tweens.killTweensOf([hero.act, hero.joints.staffArm])
    hero.setFace('hurt')
    await this.tween({ targets: hero.act, x: -16, y: 0, rotation: -0.05, scaleX: 1, scaleY: 1, duration: 260, ease: 'Quad.out' })
    await this.tween({ targets: hero.act, x: -4, y: 16, rotation: 0.05, scaleY: 0.94, duration: 200, ease: 'Quad.in' })

    hero.show(false)
    kneeling.show(true)
    const { head, orbGlow } = kneeling.joints
    head.setRotation(-0.1)
    orbGlow.setAlpha(1)
    kneeling.act.setPosition(-4, -14)
    this.tweens.add({ targets: kneeling.act, x: 0, y: 0, duration: 130, ease: 'Quad.in' })
    await this.pause(120)
    this.cameras.main.shake(120, 0.002)
    // Dust on both sides of his knee.
    for (const angle of [{ min: 172, max: 195 }, { min: -15, max: 8 }]) {
      this.burst('glow', { x: kneeling.x - 10, y: GROUND - 4 }, 7, { angle, tint: 0xf1ead2, speed: { min: 25, max: 120 }, scale: { start: 0.35, end: 0.8 }, alpha: { start: 0.5, end: 0 }, lifespan: 700 })
    }

    this.tweens.add({ targets: head, rotation: 0.08, duration: 1100, delay: 200, ease: 'Sine.inOut' })
    for (const alpha of [0.35, 0.8, 0.2, 0.5, 0]) await this.tween({ targets: orbGlow, alpha, duration: 210, ease: 'Sine.inOut' })
    this.burst('glow', kneeling.jointPosition('orb'), 9, { tint: [0x9fd8ff, 0xb79bff], speed: { min: 8, max: 34 }, gravityY: -36, scale: { start: 0.16, end: 0 }, lifespan: 1700 })
    await this.pause(650)
  }

  /** The way he wins is his own; the wait afterwards leaves a moment to look at it before the panel comes. */
  async celebrate() {
    const { hero } = this
    this.tweens.killTweensOf([hero.act, hero.joints.staffArm])
    hero.act.setPosition(0, 0).setRotation(0).setScale(1)
    hero.joints.staffArm.setRotation(0)
    await mageWins(this)
    await this.pause(600)
  }

  /** The magic circle opens under the victorious mage. The wind of it blows through the grass, and sparks start to rise. */
  openCircle() {
    const { circle, motes } = this.aura
    this.cameras.main.shake(90, 0.0016)
    this.tweens.add({ targets: circle.setVisible(true).setScale(0.15, 0.04), scaleX: 1, scaleY: 0.27, duration: 380, ease: 'Cubic.out' })
    const wind = this.add.image(VICTORY_X, GROUND, 'ring').setTint(0xf4ffe0).setAlpha(0.7).setScale(0.3, 0.08)
    this.tweens.add({ targets: wind, scaleX: 3.2, scaleY: 0.72, alpha: 0, duration: 650, ease: 'Cubic.out', onComplete: () => wind.destroy() })
    for (const angle of [{ min: 172, max: 200 }, { min: -20, max: 8 }]) {
      this.burst('petal', { x: VICTORY_X, y: GROUND - 4 }, 12, { angle, tint: [0x86ff62, 0xc8ff80, 0x5fd64a], speed: { min: 140, max: 480 }, gravityY: 300, rotate: { start: 0, end: 540 }, scale: { start: 0.5, end: 0.25 }, lifespan: 900 })
    }
    motes.start()
  }

  // ---------------------------------------------------------------- also used by spells.ts

  windUp(duration: number) {
    this.tweens.killTweensOf([this.hero.act, this.hero.joints.staffArm])
    this.tweens.add({ targets: this.hero.joints.staffArm, rotation: -0.36, duration, ease: 'Quad.out' })
    return this.tween({ targets: this.hero.act, x: -9, y: 0, rotation: -0.045, scaleX: 1.02, scaleY: 0.975, duration, ease: 'Quad.out' })
  }

  thrust(swing = 0.3) {
    const { act, joints } = this.hero
    this.tweens.chain({
      targets: joints.staffArm,
      tweens: [
        { rotation: swing, duration: 90, ease: 'Quad.out' },
        { rotation: 0, duration: 420, delay: 120, ease: 'Back.out' },
      ],
    })
    this.tweens.chain({
      targets: act,
      tweens: [
        { x: 17, rotation: 0.05, scaleX: 0.985, scaleY: 1.025, duration: 90, ease: 'Quad.out' },
        { x: 0, rotation: 0, scaleX: 1, scaleY: 1, duration: 380, delay: 90, ease: 'Back.out' },
      ],
    })
  }

  private foe(id: string): Character {
    const foe = this.foes.get(id)
    if (!foe) throw new Error(`No character on the battlefield for "${id}"`)
    return foe.character
  }

  tween(config: TweenConfig): Promise<void> {
    return new Promise((done) => {
      this.tweens.add({ ...config, onComplete: () => done(), onStop: () => done() })
    })
  }

  pause(ms: number): Promise<void> {
    return new Promise((done) => this.time.delayedCall(ms, () => done()))
  }

  burst(texture: string, at: Point, count: number, config: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig) {
    const emitter = this.add
      .particles(at.x, at.y, texture, { lifespan: 600, scale: { start: 0.6, end: 0 }, speed: { min: 80, max: 300 }, ...config, emitting: false })
      .setDepth(51)
    emitter.explode(count)
    this.time.delayedCall(1600, () => emitter.destroy())
  }

  ring(at: Point, color: number, size: number, duration = 420) {
    const ring = this.add.image(at.x, at.y, 'ring').setTint(color).setScale(0.08).setDepth(50)
    this.tweens.add({ targets: ring, scale: size * 0.67, alpha: 0, duration, ease: 'Quad.out', onComplete: () => ring.destroy() })
  }

  flashColor(color: number, alpha: number, duration = 240) {
    this.flashScreen.setFillStyle(color).setAlpha(alpha)
    this.tweens.add({ targets: this.flashScreen, alpha: 0, duration })
  }

  floatText(at: Point, text: string, color: string, size: number) {
    const label = this.add
      .text(at.x + Phaser.Math.Between(-14, 14), at.y - 30, text, {
        fontFamily: '"Lilita One"',
        fontSize: size,
        color,
        stroke: '#3d2747',
        strokeThickness: 9,
        padding: { x: 8, y: 8 },
      })
      .setResolution(PIXELS)
      .setOrigin(0.5)
      .setScale(0.3)
      .setDepth(80)
    this.tweens.add({ targets: label, scale: 1, duration: 200, ease: 'Back.out' })
    this.tweens.add({ targets: label, y: label.y - 74, duration: 950, ease: 'Quad.out' })
    this.tweens.add({ targets: label, alpha: 0, duration: 300, delay: 650, onComplete: () => label.destroy() })
  }
}
