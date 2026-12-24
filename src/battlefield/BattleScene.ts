import Phaser from 'phaser'
import { scenery } from '../art/scenery'
import type { SpellId } from '../combat/cards'
import type { Enemy, Hit, Stage } from '../combat/combat'
import { getHero, HERO_IDS, HEROES, type HeroId } from '../heroes'
import { sfx } from '../sfx'
import { Character } from './Character'
import { LOOKS } from './foes'
import type { Look } from './foes/look'
import { bringMageToLife, bringWinningGirlToLife, flair, swish } from './mage'
import { SPELLS, zap } from './spells'

export const STAGE_W = 1280
export const STAGE_H = 720
/** The canvas has more pixels than the stage has units, so art stays sharp on big screens. */
export const PIXELS = 1.5

export const GROUND = 484
/** Where the mage lands after a win: left of the panel with the rewards, so you can still see him. */
const VICTORY_X = 155
export type Point = { x: number; y: number }
type TweenConfig = Phaser.Types.Tweens.TweenBuilderConfig

export class BattleScene extends Phaser.Scene implements Stage {
  readonly ready: Promise<void>
  private markReady!: () => void
  /** The mage you play as, see `dressHero`. */
  hero!: Character
  /** The beaten mage on one knee. Takes the place of the hero after a defeat. */
  private kneeling!: Character
  /** The proud mage. Takes the place of the hero after a win. */
  private victory!: Character
  private mages!: Record<HeroId, { hero: Character; kneeling: Character; victory: Character }>
  /** The magic circles and rising sparks around the proud mage. */
  private aura!: { floor: Phaser.GameObjects.Container; back: Phaser.GameObjects.Image; motes: Phaser.GameObjects.Particles.ParticleEmitter }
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
    this.aura = this.buildAura()
    this.mages = Object.fromEntries(HERO_IDS.map((id) => [id, { hero: this.buildHero(id), kneeling: this.buildKneelingHero(id), victory: this.buildVictoriousHero(id) }])) as typeof this.mages
    this.dressHero()
    this.flashScreen = this.add.rectangle(STAGE_W / 2, STAGE_H / 2, STAGE_W + 100, STAGE_H + 100, 0xffffff).setAlpha(0).setDepth(90)
    this.markReady()
  }

  update() {
    // Shadows follow a foe that walks or jumps up to the mage.
    for (const { character } of this.foes.values()) character.shadow.x = character.x + character.act.x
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

  /** The player may have chosen the other mage on the title screen. */
  private dressHero() {
    for (const drawings of Object.values(this.mages)) for (const mage of Object.values(drawings)) mage.show(false)
    Object.assign(this, this.mages[getHero()])
  }

  private buildHero(id: HeroId) {
    const hero = new Character(this, HEROES[id].standing, 380, GROUND, 0.276, 140)
    bringMageToLife(this, hero)
    return hero
  }

  private buildKneelingHero(id: HeroId) {
    const mage = new Character(this, HEROES[id].kneeling, 380, GROUND, 0.276, 90)
    this.tweens.add({ targets: mage.idle, scaleY: 1.014, duration: 1500, ease: 'Sine.inOut', yoyo: true, repeat: -1 }) // heavy breathing
    mage.sway('cape', -0.008, 0.012, 2600)
    mage.sway('hatTip', -0.03, 0.04, 2300)
    if (mage.joints.hair) mage.sway('hair', -0.012, 0.02, 2100)
    return mage
  }

  private buildAura() {
    const [x, y] = [VICTORY_X, GROUND]
    const back = this.add.image(x, y - 165, 'sigil').setScale(0.58).setVisible(false)
    const circle = this.add.image(0, 0, 'sigil').setScale(0.6)
    const floor = this.add.container(x, y, [circle]).setVisible(false)
    this.tweens.add({ targets: circle, rotation: Math.PI * 2, duration: 14000, repeat: -1 })
    this.tweens.add({ targets: back, rotation: -Math.PI * 2, duration: 22000, repeat: -1 })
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
    return { floor, back, motes }
  }

  private buildVictoriousHero(id: HeroId) {
    const mage = new Character(this, HEROES[id].victorious, VICTORY_X, GROUND, 0.276, 140)
    mage.shadow.setDisplaySize(230, 34)
    if (id === 'sorceress') {
      bringWinningGirlToLife(this, mage)
      return mage
    }
    // A strong wind keeps pulling at everything that is loose.
    mage.sway('cape', -0.045, 0.05, 430)
    mage.sway('capeFar', -0.02, 0.035, 520, 120)
    mage.sway('skirt', -0.05, 0.06, 380, 60)
    mage.sway('hair', -0.12, 0.14, 340)
    mage.sway('hatTip', -0.07, 0.09, 460, 90)
    this.tweens.add({ targets: mage.joints.cape, scaleX: 1.06, scaleY: 0.93, duration: 610, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
    this.tweens.add({ targets: mage.joints.orb, scale: 1.1, duration: 500, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
    mage.blink()
    return mage
  }

  private showVictory(visible: boolean) {
    const { floor, back, motes } = this.aura
    this.tweens.killTweensOf(floor)
    floor.setVisible(visible)
    back.setVisible(visible)
    if (!visible) motes.stop(true)
    const tint = getHero() === 'sorceress' ? 0xffd9b0 : 0xffffff
    for (const circle of [back, ...floor.list]) (circle as Phaser.GameObjects.Image).setTint(tint)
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
    this.dressHero()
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
    if (by === 'self' || by === 'stink') return // nobody hits the mage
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

  /** The staff goes down, the crystal goes out and the mage bows. */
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
    // Dust on both sides of the knee.
    for (const angle of [{ min: 172, max: 195 }, { min: -15, max: 8 }]) {
      this.burst('glow', { x: kneeling.x - 10, y: GROUND - 4 }, 7, { angle, tint: 0xf1ead2, speed: { min: 25, max: 120 }, scale: { start: 0.35, end: 0.8 }, alpha: { start: 0.5, end: 0 }, lifespan: 700 })
    }

    this.tweens.add({ targets: head, rotation: 0.08, duration: 1100, delay: 200, ease: 'Sine.inOut' })
    for (const alpha of [0.35, 0.8, 0.2, 0.5, 0]) await this.tween({ targets: orbGlow, alpha, duration: 210, ease: 'Sine.inOut' })
    this.burst('glow', kneeling.jointPosition('orb'), 9, { tint: [0x9fd8ff, 0xb79bff], speed: { min: 8, max: 34 }, gravityY: -36, scale: { start: 0.16, end: 0 }, lifespan: 1700 })
    await this.pause(650)
  }

  /**
   * The mage leaps up, whirls his staff around, slams down on the left and snaps into a proud pose.
   * He keeps it until the next fight. Both drawings are swapped in the flash at the top of the leap.
   */
  async celebrate() {
    if (getHero() === 'sorceress') return this.celebrateWithAHop()
    const { hero, victory, aura } = this
    const leap = hero.x - victory.x
    this.tweens.killTweensOf([hero.act, hero.joints.staffArm])
    hero.act.setPosition(0, 0).setRotation(0).setScale(1)
    hero.joints.staffArm.setRotation(0)

    // Down on his knees, with the staff drawn back.
    hero.pose({ staffArm: 0.5, head: 0.07, cape: -0.05 }, 150, 'Quad.out')
    await this.tween({ targets: hero.act, x: 10, scaleX: 1.07, scaleY: 0.86, duration: 150, ease: 'Quad.out' })
    await this.pause(90)

    // Up, while the staff makes a full turn.
    sfx('wind')
    this.dust(hero.x, 8)
    this.trail(() => (hero.root.visible ? hero : victory).jointPosition('orb'), 800)
    hero.pose({ staffArm: 0.5 - Math.PI * 2, cape: { rotation: -0.3, scaleX: 0.85 }, armBack: 0.7, legL: 0.35, legR: -0.25 }, 270, 'Sine.in')
    this.tweens.add({ targets: hero.shadow, alpha: 0, duration: 200 })
    this.tweens.add({ targets: hero.act, y: -115, scaleX: 0.95, scaleY: 1.08, duration: 270, ease: 'Quad.out' })
    await this.tween({ targets: hero.act, x: -leap * 0.62, rotation: -0.16, duration: 270, ease: 'Quad.in' })

    sfx('castArcane')
    this.flare({ x: hero.root.x + hero.act.x, y: GROUND + hero.act.y - 130 }, 6.5, 240)
    hero.show(false)
    this.showVictory(true)
    victory.flash()
    victory.act.setPosition(leap * 0.38, -115).setRotation(-0.12)
    const folded = { staffArm: 1.5, armFront: 1.1, head: 0.2, legL: -0.3, legR: -0.25, cape: 0.35 }
    for (const [name, angle] of Object.entries(folded)) victory.limbs[name].setRotation(angle)
    victory.shadow.setAlpha(0)
    aura.floor.setAlpha(0)
    aura.back.setAlpha(0)
    await this.pause(60)

    // Down like a hammer.
    this.tweens.add({ targets: victory.shadow, alpha: 1, duration: 130 })
    victory.pose({ legL: 0, legR: 0 }, 130)
    await this.tween({ targets: victory.act, x: 0, y: 0, rotation: 0, duration: 130, ease: 'Quad.in' })
    sfx('boom')
    this.cameras.main.shake(260, 0.007)
    this.dust(victory.x, 16)
    this.tweens.add({ targets: aura.floor.setAlpha(1).setScale(0.2, 0.05), scaleX: 1, scaleY: 0.27, duration: 260, ease: 'Back.out' })
    victory.act.setScale(1.08, 0.84)
    victory.pose({ head: 0.26 }, 60)
    await this.pause(110)

    // And the pose, in one snap.
    sfx('hitArcane')
    this.flashColor(0xe6d2ff, 0.3)
    this.tweens.add({ targets: victory.act, scaleX: 1, scaleY: 1, duration: 300, ease: 'Back.out' })
    victory.pose({ staffArm: 0, armFront: 0, head: 0 }, 170, 'Back.out')
    victory.pose({ cape: 0 }, 420, 'Back.out')
    this.tweens.add({ targets: aura.back.setScale(0.15), scale: 0.58, alpha: 0.6, duration: 340, ease: 'Back.out' })
    this.ring(victory.center, 0xd9b3ff, 3.4, 520)
    await this.pause(150)
    const orb = victory.jointPosition('orb')
    this.glint(orb, 1.9)
    this.burst('spark', orb, 22, { tint: [0xffffff, 0xd6a8ff, 0x9fd0ff, 0xffe39a], speed: { min: 160, max: 460 }, scale: { start: 0.55, end: 0 }, lifespan: 800 })
    aura.motes.start()
    await this.pause(700)
  }

  /** The sorceress makes one light hop to the left, turns around with a twirl of her staff, and lands with a smile and a wink. */
  private async celebrateWithAHop() {
    const { hero, victory, aura } = this
    const leap = hero.x - victory.x
    this.tweens.killTweensOf([hero.act, hero.joints.staffArm])
    hero.act.setPosition(0, 0).setRotation(0).setScale(1)
    hero.joints.staffArm.setRotation(0)

    hero.pose({ staffArm: 0.25, head: 0.05 }, 150, 'Quad.out')
    await this.tween({ targets: hero.act, scaleX: 1.04, scaleY: 0.91, duration: 150, ease: 'Quad.out' })

    // Up. She turns away from us, and the other drawing turns back.
    sfx('wind')
    this.trail(() => (hero.root.visible ? hero : victory).jointPosition('orb'), 460, [0xff8fc4, 0xffdf9e])
    hero.pose({ staffArm: -Math.PI, legL: 0.2, legR: -0.2, hair: 0.2, cape: 0.15 }, 230, 'Sine.in')
    this.tweens.add({ targets: hero.shadow, alpha: 0, duration: 200 })
    this.tweens.add({ targets: hero.act, x: -leap / 2, scaleY: 1.03, duration: 230 })
    this.tweens.add({ targets: hero.act, scaleX: 0.1, delay: 130, duration: 100, ease: 'Sine.in' })
    await this.tween({ targets: hero.act, y: -70, duration: 230, ease: 'Quad.out' })
    hero.show(false)
    this.showVictory(true)
    aura.floor.setAlpha(0)
    aura.back.setAlpha(0)

    // And down again.
    victory.act.setPosition(leap / 2, -70).setScale(0.1, 1.03)
    for (const [name, angle] of Object.entries({ staffArm: Math.PI, legL: 0.15, legR: -0.35, hair: 0.4, lock: 0.2, cape: 0.3, hatTip: 0.3 })) victory.limbs[name].setRotation(angle)
    victory.pose({ staffArm: 0 }, 380, 'Back.out')
    victory.pose({ legL: 0, legR: 0 }, 230)
    this.tweens.add({ targets: victory.shadow.setAlpha(0), alpha: 1, duration: 230 })
    this.tweens.add({ targets: victory.act, scaleX: 1, duration: 110, ease: 'Sine.out' })
    this.tweens.add({ targets: victory.act, x: 0, duration: 230, ease: 'Sine.out' })
    await this.tween({ targets: victory.act, y: 0, duration: 230, ease: 'Quad.in' })
    this.dust(victory.x, 5)
    victory.pose({ hair: 0, lock: 0, cape: 0, hatTip: 0 }, 600, 'Back.out')
    this.tweens.chain({ targets: victory.act, tweens: [{ scaleX: 1.04, scaleY: 0.93, duration: 80, ease: 'Quad.out' }, { scaleX: 1, scaleY: 1, duration: 320, ease: 'Back.out' }] })
    this.tweens.add({ targets: aura.floor.setAlpha(1).setScale(0.2, 0.05), scaleX: 1, scaleY: 0.27, duration: 420, ease: 'Back.out' })
    this.tweens.add({ targets: aura.back.setScale(0.15), scale: 0.58, alpha: 0.6, duration: 480, ease: 'Back.out' })
    aura.motes.start()
    await this.pause(400)

    sfx('relic')
    victory.flashFace('wink', 750)
    this.burst('spark', victory.jointPosition('orb'), 14, { tint: [0xffffff, 0xffb3d6, 0xffe08a], speed: { min: 60, max: 240 }, scale: { start: 0.45, end: 0 }, lifespan: 800 })
    await this.pause(700)
  }

  /** Dust and blown grass on both sides of the feet. */
  private dust(x: number, count: number) {
    for (const angle of [{ min: 170, max: 205 }, { min: -25, max: 10 }]) {
      this.burst('glow', { x, y: GROUND - 4 }, count, { angle, tint: 0xf1ead2, speed: { min: 40, max: 260 }, scale: { start: 0.4, end: 1 }, alpha: { start: 0.55, end: 0 }, lifespan: 650 })
      this.burst('petal', { x, y: GROUND - 6 }, count, { angle, tint: [0x86ff62, 0xc8ff80, 0x5fd64a], speed: { min: 160, max: 520 }, gravityY: 420, rotate: { start: 0, end: 540 }, scale: { start: 0.5, end: 0.25 }, lifespan: 900 })
    }
  }

  /** A burst of light that is gone in a moment. */
  private flare(at: Point, size: number, duration: number) {
    for (const [tint, scale] of [[0xb06bff, size], [0xffffff, size * 0.6]]) {
      const light = this.add.image(at.x, at.y, 'glow').setTint(tint).setScale(scale).setDepth(52)
      this.tweens.add({ targets: light, scale: scale * 1.35, alpha: 0, duration, ease: 'Quad.in', onComplete: () => light.destroy() })
    }
  }

  /** A star of light, like the sun on polished steel. */
  private glint(at: Point, size: number) {
    const star = this.add.image(at.x, at.y, 'spark').setScale(0.2).setDepth(52)
    this.tweens.chain({
      targets: star,
      tweens: [
        { scale: size, rotation: 0.5, duration: 130, ease: 'Quad.out' },
        { scale: 0, rotation: 1.1, duration: 260, ease: 'Quad.in' },
      ],
      onComplete: () => star.destroy(),
    })
  }

  /** A ribbon of light that follows something fast. */
  private trail(at: () => Point, duration: number, [outer, inner] = [0x9a5cff, 0xb9dcff]) {
    const ribbon = this.add.graphics().setDepth(49)
    let path: (Point & { time: number })[] = []
    const draw = () => {
      const { now } = this.time
      path = [...path, { ...at(), time: now }].filter(({ time }) => time > now - 150)
      ribbon.clear()
      if (path.length < 3) return
      const points = new Phaser.Curves.Spline(path.map(({ x, y }) => new Phaser.Math.Vector2(x, y))).getPoints(48)
      for (const [color, width] of [[outer, 34], [inner, 20], [0xffffff, 9]]) {
        for (let i = 1; i < points.length; i++) {
          const t = i / points.length
          ribbon.lineStyle(width * t, color, t * 0.8).lineBetween(points[i - 1].x, points[i - 1].y, points[i].x, points[i].y)
        }
        ribbon.fillStyle(color, 0.8).fillCircle(path.at(-1)!.x, path.at(-1)!.y, width / 2)
      }
    }
    this.events.on('postupdate', draw) // after the tweens, so it does not lag behind
    this.time.delayedCall(duration, () => {
      this.events.off('postupdate', draw)
      ribbon.destroy()
    })
  }

  // ---------------------------------------------------------------- also used by spells.ts

  windUp(duration: number) {
    swish(this.hero, -0.07, duration)
    this.tweens.killTweensOf([this.hero.act, this.hero.joints.staffArm])
    this.tweens.add({ targets: this.hero.joints.staffArm, rotation: -0.36, duration, ease: 'Quad.out' })
    return this.tween({ targets: this.hero.act, x: -9, y: 0, rotation: -0.045, scaleX: 1.02, scaleY: 0.975, duration, ease: 'Quad.out' })
  }

  thrust(swing = 0.3) {
    const { act, joints } = this.hero
    flair(this.hero)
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
