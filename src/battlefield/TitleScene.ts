import Phaser from 'phaser'
import { getHero, HERO_IDS, HEROES, onHeroChange, type HeroId } from '../heroes'
import { STAGE_H, STAGE_W, PIXELS } from './BattleScene'
import { Character } from './Character'
import { bringMageToLife } from './mage'

/** The mage stands on the stone ledge in the lower left. */
const LEDGE = { x: 278, y: 622 }
const ORBIT = { x: 292, y: 452, width: 200, height: 70, seconds: 26 }
/** Every kind of magic twice. */
const CARDS = ['cardRed', 'cardBlue', 'cardGold', 'cardViolet', 'cardRed', 'cardBlue', 'cardGold', 'cardViolet']

/** The picture behind the title menu, with the chosen mage and the cards. */
export class TitleScene extends Phaser.Scene {
  readonly ready: Promise<void>
  private markReady!: () => void
  private cards: Phaser.GameObjects.Image[] = []
  private mages!: Record<HeroId, Character>

  constructor(private art: Map<string, HTMLCanvasElement>) {
    super('title')
    this.ready = new Promise((done) => (this.markReady = done))
  }

  create() {
    // This scene comes first, so it hands the textures to the game. The fight uses the same ones.
    for (const [key, canvas] of this.art) this.textures.addCanvas(key, canvas)
    this.cameras.main.setZoom(PIXELS).centerOn(STAGE_W / 2, STAGE_H / 2)
    this.add.image(STAGE_W / 2, STAGE_H / 2, 'titleBackground').setDisplaySize(STAGE_W, STAGE_H)

    const crystal = this.add.image(640, 98, 'glow').setTint(0x7fe4ff).setScale(1.5).setAlpha(0.1).setBlendMode('ADD')
    this.tweens.add({ targets: crystal, alpha: 0.4, scale: 2, duration: 1900, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
    this.addFireflies()

    this.mages = Object.fromEntries(HERO_IDS.map((id) => [id, this.addMage(id)])) as Record<HeroId, Character>
    onHeroChange(() => this.swapMage())

    this.cards = CARDS.map((key) => this.add.image(0, 0, key))
    this.markReady()
  }

  private addMage(id: HeroId) {
    const mage = new Character(this, HEROES[id].standing, LEDGE.x, LEDGE.y, 0.338, 170)
    mage.shadow.setDepth(9).setTint(0x2e2a26).setTintMode(Phaser.TintModes.FILL) // made for grass, but this is stone
    mage.root.setDepth(10)
    mage.show(id === getHero())
    bringMageToLife(this, mage)
    return mage
  }

  /** The chosen mage pops up in a puff of light. */
  private swapMage() {
    for (const mage of Object.values(this.mages)) mage.show(false)
    const mage = this.mages[getHero()]
    mage.reset()
    this.tweens.add({ targets: mage.act, scaleX: { from: 0.8, to: 1 }, scaleY: { from: 1.12, to: 1 }, duration: 380, ease: 'Back.out' })
    mage.flash()
    if (mage.joints.eyesWink) this.time.delayedCall(300, () => mage.flashFace('wink', 900))
    const { x, y } = mage.center
    const light = this.add.image(x, y, 'glow').setTint(0xfff0c8).setBlendMode('ADD').setScale(4.4).setDepth(30)
    this.tweens.add({ targets: light, scale: 6, alpha: 0, duration: 420, ease: 'Quad.out', onComplete: () => light.destroy() })
    const sparks = this.add
      .particles(x, y, 'spark', { speed: { min: 140, max: 420 }, scale: { start: 0.6, end: 0 }, lifespan: { min: 400, max: 800 }, tint: [0xffffff, 0xffe28a, 0xbfe6ff], emitting: false })
      .setDepth(31)
    sparks.explode(26)
    this.time.delayedCall(900, () => sparks.destroy())
  }

  /** The cards circle the mage: behind the back on the far side, in front of the cape on the near side. */
  update(time: number) {
    this.cards.forEach((card, i) => {
      const angle = (time / 1000 / ORBIT.seconds + i / this.cards.length) * Math.PI * 2
      const near = Math.sin(angle)
      const sway = Math.sin(time / 900 + i * 2.1)
      card
        .setPosition(ORBIT.x + Math.cos(angle) * ORBIT.width, ORBIT.y + near * ORBIT.height + sway * 9)
        .setRotation(Math.cos(angle) * 0.2 + sway * 0.12)
        .setScale(0.25 + near * 0.04)
        .setAlpha(0.86 + near * 0.14)
        .setDepth(near > 0 ? 20 + near : 5)
    })
  }

  private addFireflies() {
    this.add.particles(0, 0, 'glow', {
      x: { min: 0, max: STAGE_W },
      y: { min: 380, max: STAGE_H },
      lifespan: { min: 4000, max: 8000 },
      speedX: { min: -10, max: 14 },
      speedY: { min: -26, max: -8 },
      scale: { min: 0.05, max: 0.13 },
      alpha: { values: [0, 0.9, 0.4, 0.9, 0] },
      tint: [0xfff0a0, 0xffd76a, 0xd6f7ff],
      frequency: 260,
      advance: 6000,
      blendMode: 'ADD',
    })
  }
}
