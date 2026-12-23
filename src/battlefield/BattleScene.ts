import Phaser from 'phaser'
import { scenery } from '../art/scenery'
import type { SpellId } from '../combat/cards'
import type { Hit, Stage } from '../combat/combat'
import { sfx } from '../sfx'
import { Character } from './Character'
import { bringMageToLife } from './mage'

export const STAGE_W = 1280
export const STAGE_H = 720
/** The canvas has more pixels than the stage has units, so art stays sharp on big screens. */
export const PIXELS = 1.5

const GROUND = 484
type Point = { x: number; y: number }
type TweenConfig = Phaser.Types.Tweens.TweenBuilderConfig

export class BattleScene extends Phaser.Scene implements Stage {
  readonly ready: Promise<void>
  private markReady!: () => void
  private hero!: Character
  /** The beaten mage on one knee. Takes the place of the hero when he loses. */
  private kneeling!: Character
  private staffHeight = 0
  private foes = new Map<string, Character>()
  private flames = new Map<string, Phaser.GameObjects.Particles.ParticleEmitter>()
  private flashScreen!: Phaser.GameObjects.Rectangle

  constructor() {
    super('battle')
    this.ready = new Promise((done) => (this.markReady = done))
  }

  create() {
    this.cameras.main.setZoom(PIXELS).centerOn(STAGE_W / 2, STAGE_H / 2)
    this.buildScenery()
    this.hero = this.buildHero()
    this.kneeling = this.buildKneelingHero()
    this.staffHeight = this.hero.joints.staffArm.y
    this.foes.set('enemy0', this.buildJelly(890, GROUND))
    this.flashScreen = this.add.rectangle(STAGE_W / 2, STAGE_H / 2, STAGE_W + 100, STAGE_H + 100, 0xffffff).setAlpha(0).setDepth(90)
    this.markReady()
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

  private buildJelly(x: number, y: number) {
    const jelly = new Character(this, 'jellyfish', x, y, 0.238, 144)
    const float = (part: string, props: Partial<TweenConfig>) =>
      this.tweens.add({ targets: jelly.joints[part], ease: 'Sine.inOut', yoyo: true, repeat: -1, ...props } as TweenConfig)
    jelly.shadow.setDisplaySize(136, 24)
    this.tweens.add({ targets: jelly.idle, y: -12, duration: 1700, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
    this.tweens.add({ targets: jelly.shadow, scaleX: jelly.shadow.scaleX * 0.86, scaleY: jelly.shadow.scaleY * 0.86, duration: 1700, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
    // The bell squeezes as it floats up, like a real jellyfish.
    float('bell', { scaleX: 0.965, scaleY: 1.04, duration: 850 })
    float('skirt', { scaleX: 1.03, scaleY: 0.95, duration: 850 })
    float('aura', { scale: 1.04, alpha: 0.75, duration: 1700 })
    for (let i = 0; i < 9; i++) {
      jelly.sway(`tentacle${i}`, -0.1, 0.1, 1400 + i * 110, i * 160)
      float(`tentacle${i}`, { scaleY: 1.08, duration: 1700, delay: 220 })
    }
    jelly.sway('antennaL', -0.09, 0.07, 1600)
    jelly.sway('antennaR', -0.07, 0.09, 1800, 200)
    // The wind around it drifts at its own pace.
    float('swirlL', { x: '-=30', alpha: 0.45, duration: 2600 })
    float('swirlR', { x: '+=34', alpha: 0.45, duration: 3000, delay: 500 })
    float('wispL', { x: '-=22', y: '-=10', duration: 2900 })
    float('wispR', { x: '+=26', y: '-=12', duration: 3300, delay: 300 })
    float('sparkL', { scale: 0.6, alpha: 0.5, duration: 1300 })
    float('sparkR', { scale: 0.7, alpha: 0.6, duration: 1600, delay: 700 })
    jelly.blink()
    return jelly
  }

  // ---------------------------------------------------------------- called by the combat rules

  async start(enemyIds: string[]) {
    this.kneeling.show(false)
    this.hero.reset()
    this.tweens.killTweensOf(this.hero.joints.staffArm)
    this.hero.joints.staffArm.setRotation(0).setY(this.staffHeight) // still raised after a win
    this.hero.act.x = -450
    const landings = enemyIds.map((id, i) => {
      const foe = this.foe(id)
      foe.reset()
      this.setBurning(id, false)
      foe.act.y = -610
      return this.tween({ targets: foe.act, y: 0, duration: 900, delay: 250 + i * 150, ease: 'Bounce.out' })
    })
    await Promise.all([this.tween({ targets: this.hero.act, x: 0, duration: 750, ease: 'Back.out' }), ...landings])
  }

  async cast(spell: SpellId, targetIds: string[]) {
    const targets = targetIds.map((id) => this.foe(id))
    if (spell === 'fireball') return this.castFireball(targets[0])
    if (spell === 'shield') return this.castShield()
    if (spell === 'lightning') return this.castLightning(targets)
    return this.castArcane(targets[0])
  }

  async attack(enemyId: string) {
    const foe = this.foe(enemyId)
    // In a combo, the next jab starts while the foe is still flying back.
    this.tweens.killTweensOf(foe.act)
    const reach = this.hero.x + 170 - foe.x
    await this.tween({ targets: foe.act, x: 23, scaleX: 1.16, scaleY: 0.82, duration: 230, ease: 'Quad.out' })
    sfx('boing')
    await this.tween({ targets: foe.act, x: reach, y: { from: 0, to: -24 }, scaleX: 0.88, scaleY: 1.14, rotation: -0.3, duration: 190, ease: 'Quad.in' })
    this.tweens.add({ targets: foe.act, x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, duration: 420, ease: 'Back.out' })
  }

  async puff(enemyId: string) {
    const foe = this.foe(enemyId)
    sfx('puff')
    await this.tween({ targets: foe.act, scaleX: 0.86, scaleY: 0.8, duration: 260, ease: 'Quad.out' })
    this.ring(foe.center, 0xc9b6ff, 1.5)
    this.burst('bubble', foe.center, 14, { speed: { min: 60, max: 240 }, gravityY: -140, scale: { start: 0.55, end: 0.1 }, lifespan: 1000 })
    this.floatText(foe.center, 'Puffed up!', '#ff8f7d', 32)
    await this.tween({ targets: foe.act, scaleX: 1.3, scaleY: 1.3, duration: 260, ease: 'Back.out' })
    await this.tween({ targets: foe.act, scaleX: 1, scaleY: 1, duration: 420, ease: 'Bounce.out' })
  }

  hurt(unitId: string, { dealt, blocked, by }: Hit) {
    const isHero = unitId === 'hero'
    const unit = isHero ? this.hero : this.foe(unitId)
    if (blocked) {
      this.floatText({ x: unit.center.x - 34, y: unit.center.y - 20 }, dealt ? `-${blocked}` : 'Blocked!', '#a9dcff', 30)
      this.burst('spark', unit.center, 8, { tint: 0xbfe6ff, speed: { min: 120, max: 300 } })
      if (!dealt) sfx('blocked')
    }
    if (!dealt) return

    unit.flash()
    unit.wince()
    this.floatText(unit.center, `${dealt}`, by === 'burn' ? '#ffb03a' : isHero ? '#ff6b6b' : '#ffffff', 40 + Math.min(dealt, 20) * 1.6)
    if (by === 'burn') {
      sfx('burn')
      return
    }
    if (isHero) sfx('hurt')
    this.cameras.main.shake(140 + dealt * 8, 0.0025 + dealt * 0.0004)
    const push = isHero ? -1 : 1
    // The foe may still be flying back from its own attack, so only the unit that was hit moves.
    this.tweens.killTweensOf(unit.act)
    unit.act.setPosition(0, 0).setRotation(0)
    this.tweens.chain({
      targets: unit.act,
      tweens: [
        { x: push * (12 + dealt * 1.4), rotation: push * 0.12, scaleX: 0.88, scaleY: 1.1, duration: 80, ease: 'Quad.out' },
        { x: 0, rotation: 0, scaleX: 1, scaleY: 1, duration: 480, ease: 'Elastic.out' },
      ],
    })
  }

  setBurning(unitId: string, burning: boolean) {
    let fire = this.flames.get(unitId)
    if (!fire) {
      const { x, y } = this.foe(unitId)
      // Only a hint: the burn icon already tells the story.
      fire = this.add
        .particles(x, y - 70, 'flame', {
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
    if (burning) fire.start()
    else fire.stop()
  }

  async die(unitId: string) {
    if (unitId === 'hero') return this.fallToOneKnee()
    const foe = this.foe(unitId)
    this.setBurning(unitId, false)
    this.tweens.killTweensOf(foe.act)
    foe.setFace('hurt')
    await this.tween({ targets: foe.act, scaleX: 1.35, scaleY: 1.35, rotation: 0.2, duration: 420, ease: 'Back.in' })
    sfx('pop')
    foe.root.setVisible(false)
    foe.shadow.setVisible(false)
    this.ring(foe.center, 0xffffff, 1.9)
    this.burst('bubble', foe.center, 26, { speed: { min: 80, max: 420 }, gravityY: -60, scale: { start: 0.8, end: 0.1 }, lifespan: 1300 })
    this.burst('star', foe.center, 12, { speed: { min: 160, max: 420 }, gravityY: 700, scale: { start: 0.55, end: 0.2 }, lifespan: 1200, rotate: { start: 0, end: 360 } })
    await this.pause(500)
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

  /** The mage raises his staff and the crystal lights up. He keeps it raised until the next fight. */
  async celebrate() {
    const { hero } = this
    const { staffArm, cape } = hero.joints
    this.tweens.killTweensOf([hero.act, staffArm])
    hero.act.setPosition(0, 0).setRotation(0).setScale(1)
    await this.tween({ targets: staffArm, rotation: 0.1, duration: 300, ease: 'Sine.inOut' })
    hero.setFace('smile')
    await this.tween({ targets: staffArm, rotation: -0.3, y: staffArm.y - 44, duration: 420, ease: 'Cubic.out' })

    const orb = hero.jointPosition('orb')
    const light = this.add.image(orb.x, orb.y, 'glow').setTint(0xbfe6ff).setBlendMode('ADD').setScale(0.5).setAlpha(0.95).setDepth(49)
    this.tweens.add({ targets: light, scale: 6, alpha: 0, duration: 1300, ease: 'Quad.out', onComplete: () => light.destroy() })
    this.ring(orb, 0xcfeaff, 1.5)
    this.flashColor(0xcfe4ff, 0.22)
    // A circle of light spreads over the grass and lifts his cape.
    const circle = this.add.image(hero.x, GROUND, 'ring').setTint(0xd5f0ff).setScale(0.2, 0.05).setAlpha(0.9)
    this.tweens.add({ targets: circle, scaleX: 1.5, scaleY: 0.36, alpha: 0, duration: 1100, ease: 'Quad.out', onComplete: () => circle.destroy() })
    this.tweens.add({ targets: cape, scaleX: 1.16, scaleY: 0.94, duration: 420, ease: 'Sine.out', yoyo: true })
    const motes = this.add
      .particles(hero.x, GROUND, 'spark', {
        x: { min: -125, max: 135 },
        y: { min: -40, max: 0 },
        speedY: { min: -230, max: -110 },
        speedX: { min: -14, max: 14 },
        scale: { start: 0.34, end: 0 },
        alpha: { start: 1, end: 0.2 },
        tint: [0xffffff, 0xd9f3ff, 0xd8c8ff, 0xffedb8],
        lifespan: { min: 1200, max: 1900 },
        frequency: 38,
      })
      .setDepth(51)
    this.time.delayedCall(1500, () => motes.stop())
    this.time.delayedCall(3800, () => motes.destroy())
    await this.pause(1500)
  }

  // ---------------------------------------------------------------- spells

  private async castFireball(target: Character) {
    await this.windUp(150)
    sfx('castFire')
    this.thrust()
    await this.pause(80) // the staff points at the foe now
    const from = this.hero.jointPosition('orb')
    const ball = this.add.image(from.x, from.y, 'fireball').setScale(0.2).setDepth(50)
    const trail = this.add
      .particles(0, 0, 'glow', {
        speed: { min: 10, max: 60 },
        scale: { start: 0.7, end: 0.1 },
        alpha: { start: 0.6, end: 0 },
        tint: [0xffc23a, 0xff8a2b, 0xff5a2a],
        lifespan: 380,
        frequency: 10,
      })
      .setDepth(49)
    this.tweens.add({ targets: ball, scale: 0.68, duration: 160 })
    await this.fly(ball, from, target.center, -90, 330, trail)
    ball.destroy()
    sfx('hitFire')
    this.flashColor(0xffa040, 0.25)
    this.ring(target.center, 0xffb03a, 1.3)
    this.burst('glow', target.center, 26, { tint: [0xffe08a, 0xff8a2b, 0xff4a2a], speed: { min: 80, max: 420 }, scale: { start: 1, end: 0 }, blendMode: 'ADD' })
  }

  private async castShield() {
    await this.windUp(110)
    sfx('shield')
    this.thrust()
    const { x, y } = this.hero.center
    const bubble = this.add.image(x + 6, y - 6, 'shieldBubble').setScale(0.1).setAlpha(0.95).setDepth(50)
    this.burst('spark', { x, y }, 14, { tint: 0xcfeeff, speed: { min: 120, max: 260 }, gravityY: -120, scale: { start: 0.6, end: 0 }, lifespan: 800 })
    await this.tween({ targets: bubble, scale: 0.73, duration: 260, ease: 'Back.out' })
    this.tweens.add({ targets: bubble, alpha: 0, scale: 0.79, duration: 420, delay: 160, onComplete: () => bubble.destroy() })
  }

  private async castLightning(targets: Character[]) {
    await this.windUp(200)
    this.thrust(-0.5)
    const orb = this.hero.jointPosition('orb')
    this.ring(orb, 0xfff0a0, 0.6)
    await this.pause(110)
    sfx('hitLightning')
    this.flashColor(0xfffbe0, 0.5)
    for (const { center } of targets) {
      const bolts = this.add.graphics().setDepth(50)
      let frame = 0
      const strike = () => {
        bolts.clear()
        if (frame++ > 4) return void bolts.destroy()
        const main = zigzag({ x: center.x + Phaser.Math.Between(-50, 50), y: -20 }, center, 9, 34)
        const mid = main[4]
        const fork = zigzag(mid, { x: mid.x + Phaser.Math.Between(-130, 130), y: mid.y + 110 }, 4, 18)
        for (const [width, color, alpha] of [[24, 0x8fb8ff, 0.35], [11, 0xffd84a, 1], [5, 0xffffff, 1]]) {
          bolts.lineStyle(width, color, alpha).strokePoints(main)
          bolts.lineStyle(width * 0.5, color, alpha).strokePoints(fork)
        }
        this.time.delayedCall(55, strike)
      }
      strike()
      this.burst('spark', center, 16, { tint: [0xfff3a8, 0xffffff], speed: { min: 160, max: 460 }, scale: { start: 0.7, end: 0 } })
    }
  }

  private async castArcane(target: Character) {
    sfx('castArcane')
    const orb = this.hero.jointPosition('orb')
    const halo = this.add.image(orb.x, orb.y, 'ring').setTint(0xe59bff).setScale(0.9).setAlpha(0).setDepth(50)
    this.tweens.add({ targets: halo, scale: 0.05, alpha: 1, duration: 330, ease: 'Quad.in', onComplete: () => halo.destroy() })
    await this.windUp(340)
    this.thrust()
    await this.pause(80)
    const from = this.hero.jointPosition('orb')
    const bolts = [-190, -95, 0, 80, 150].map(async (bend, i) => {
      const bolt = this.add.image(from.x, from.y, 'arcane').setScale(0.5).setDepth(50)
      const trail = this.add
        .particles(0, 0, 'glow', { scale: { start: 0.5, end: 0 }, alpha: { start: 0.55, end: 0 }, tint: [0xe59bff, 0x9a5cff], lifespan: 320, frequency: 12 })
        .setDepth(49)
      this.tweens.add({ targets: bolt, angle: 360, duration: 420 })
      await this.fly(bolt, from, target.center, bend, 360 + i * 14, trail)
      bolt.destroy()
    })
    await Promise.all(bolts)
    sfx('hitArcane')
    this.flashColor(0xd9a0ff, 0.35)
    this.ring(target.center, 0xe59bff, 1.7)
    this.ring(target.center, 0xffffff, 1)
    this.burst('spark', target.center, 28, { tint: [0xffffff, 0xe59bff, 0xb47bff], speed: { min: 120, max: 520 }, scale: { start: 0.9, end: 0 }, lifespan: 700 })
  }

  private windUp(duration: number) {
    this.tweens.killTweensOf([this.hero.act, this.hero.joints.staffArm])
    this.tweens.add({ targets: this.hero.joints.staffArm, rotation: -0.36, duration, ease: 'Quad.out' })
    return this.tween({ targets: this.hero.act, x: -9, y: 0, rotation: -0.045, scaleX: 1.02, scaleY: 0.975, duration, ease: 'Quad.out' })
  }

  private thrust(swing = 0.3) {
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

  // ---------------------------------------------------------------- helpers

  private foe(id: string): Character {
    const foe = this.foes.get(id)
    if (!foe) throw new Error(`No character on the battlefield for "${id}"`)
    return foe
  }

  private tween(config: TweenConfig): Promise<void> {
    return new Promise((done) => {
      this.tweens.add({ ...config, onComplete: () => done(), onStop: () => done() })
    })
  }

  private pause(ms: number): Promise<void> {
    return new Promise((done) => this.time.delayedCall(ms, () => done()))
  }

  /** Moves an image along a curve. A negative bend curves upwards. */
  private async fly(image: Phaser.GameObjects.Image, from: Point, to: Point, bend: number, duration: number, trail: Phaser.GameObjects.Particles.ParticleEmitter) {
    const control = new Phaser.Math.Vector2((from.x + to.x) / 2, (from.y + to.y) / 2 + bend)
    const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(from.x, from.y), control, new Phaser.Math.Vector2(to.x, to.y))
    const place = (t: number) => {
      const p = curve.getPoint(t)
      image.setPosition(p.x, p.y)
      if (image.texture.key === 'fireball') image.setRotation(curve.getTangent(t).angle())
      // Move the point where particles appear. Moving the emitter would drag the whole trail along.
      trail.particleX = p.x
      trail.particleY = p.y
    }
    place(0)
    await new Promise<void>((done) => {
      this.tweens.addCounter({ from: 0, to: 1, duration, ease: 'Quad.in', onUpdate: (tw) => place(tw.getValue() ?? 1), onComplete: () => done() })
    })
    trail.stop()
    this.time.delayedCall(600, () => trail.destroy())
  }

  private burst(texture: string, at: Point, count: number, config: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig) {
    const emitter = this.add
      .particles(at.x, at.y, texture, { lifespan: 600, scale: { start: 0.6, end: 0 }, speed: { min: 80, max: 300 }, ...config, emitting: false })
      .setDepth(51)
    emitter.explode(count)
    this.time.delayedCall(1600, () => emitter.destroy())
  }

  private ring(at: Point, color: number, size: number) {
    const ring = this.add.image(at.x, at.y, 'ring').setTint(color).setScale(0.08).setDepth(50)
    this.tweens.add({ targets: ring, scale: size * 0.67, alpha: 0, duration: 420, ease: 'Quad.out', onComplete: () => ring.destroy() })
  }

  private flashColor(color: number, alpha: number) {
    this.flashScreen.setFillStyle(color).setAlpha(alpha)
    this.tweens.add({ targets: this.flashScreen, alpha: 0, duration: 240 })
  }

  private floatText(at: Point, text: string, color: string, size: number) {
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

function zigzag(from: Point, to: Point, steps: number, spread: number): Phaser.Math.Vector2[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    const off = i === 0 || i === steps ? 0 : Phaser.Math.Between(-spread, spread)
    return new Phaser.Math.Vector2(from.x + (to.x - from.x) * t + off, from.y + (to.y - from.y) * t)
  })
}
