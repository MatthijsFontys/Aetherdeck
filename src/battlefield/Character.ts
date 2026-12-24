import Phaser from 'phaser'
import { RIGS } from './textures'

type Container = Phaser.GameObjects.Container

/**
 * A character built from SVG parts. Movement is split over nested containers so tweens never fight:
 * `root` is the place on the stage, `act` is for attacks and hits, `idle` is for breathing and
 * floating, and `joints` are the separate body parts. `root`, `act` and `idle` move in stage units;
 * only the joints are scaled, so it does not matter how large the art was drawn.
 */
export class Character {
  readonly root: Container
  readonly act: Container
  readonly idle: Container
  readonly joints: Record<string, Container> = {}
  /** A second layer inside every joint. Only for poses, so an attack never fights with the swaying. */
  readonly limbs: Record<string, Container> = {}
  /** What the player sees on it now, see `Look.state`. */
  state?: string
  readonly shadow: Phaser.GameObjects.Image
  private images: Phaser.GameObjects.Image[] = []
  private faceTimer?: Phaser.Time.TimerEvent

  constructor(
    private scene: Phaser.Scene,
    private rigName: string,
    public x: number,
    readonly y: number,
    scale: number,
    /** Middle of the body, measured up from the ground. */
    readonly middle: number,
  ) {
    const art = RIGS[rigName]
    this.shadow = scene.add.image(x, y, 'shadow').setDisplaySize(190, 34)
    this.idle = scene.add.container()
    this.act = scene.add.container(0, 0, [this.idle])
    this.root = scene.add.container(x, y, [this.act])
    const body = scene.add.container().setScale(scale)
    this.idle.add(body)

    const pivots: Record<string, [number, number]> = {}
    for (const part of art.parts) {
      const [px, py] = part.pivot
      const [ox, oy] = part.parent ? pivots[part.parent] : art.origin
      const image = scene.add
        .image(part.box[0] - px, part.box[1] - py, `${rigName}.${part.name}`)
        .setOrigin(0)
        .setScale(1 / art.textureScale)
      const limb = scene.add.container(0, 0, [image])
      const joint = scene.add.container(px - ox, py - oy, [limb]).setVisible(!part.hidden)
      ;(part.parent ? this.limbs[part.parent] : body).add(joint)
      pivots[part.name] = part.pivot
      this.joints[part.name] = joint
      this.limbs[part.name] = limb
      this.images.push(image)
    }
  }

  get center() {
    return { x: this.root.x + this.act.x, y: this.root.y + this.act.y - this.middle }
  }

  moveTo(x: number) {
    this.x = x
    this.root.x = x
    this.shadow.x = x
  }

  /** Stage position of a joint, for example the orb on the staff. */
  jointPosition(name: string) {
    const m = this.joints[name].getWorldTransformMatrix()
    return { x: m.tx, y: m.ty }
  }

  reset() {
    this.scene.tweens.killTweensOf([this.act, ...Object.values(this.limbs)])
    this.act.setPosition(0, 0).setScale(1).setRotation(0).setAlpha(1)
    for (const { name, hidden } of RIGS[this.rigName].parts) {
      this.limbs[name].setPosition(0, 0).setScale(1).setRotation(0).setAlpha(1)
      this.joints[name].setVisible(!hidden)
    }
    this.state = undefined
    this.show(true)
    this.setFace('calm')
  }

  flash() {
    for (const image of this.images) image.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL)
    this.scene.time.delayedCall(80, () => {
      for (const image of this.images) image.clearTint().setTintMode(Phaser.TintModes.MULTIPLY)
    })
  }

  show(visible: boolean) {
    this.root.setVisible(visible)
    this.shadow.setVisible(visible).setAlpha(1)
  }

  /** Turns body parts into a pose, on top of the swaying. A number is a rotation. */
  pose(parts: Record<string, number | object>, duration: number, ease = 'Sine.inOut', delay = 0) {
    for (const [name, to] of Object.entries(parts)) {
      const limb = this.limbs[name]
      this.scene.tweens.killTweensOf(limb)
      this.scene.tweens.add({ targets: limb, duration, ease, delay, ...(typeof to === 'number' ? { rotation: to } : to) })
    }
  }

  /** Every body part goes back to how it was drawn. */
  relax(duration: number, delay = 0, ease = 'Sine.inOut') {
    const rest = { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 }
    this.pose(Object.fromEntries(Object.keys(this.limbs).map((name) => [name, rest])), duration, ease, delay)
  }

  /** Shows the parts that belong to an expression. Not every character has all of them. */
  setFace(face: 'calm' | 'hurt' | 'smile' | 'sing' | 'wink') {
    this.faceTimer?.remove()
    const parts = {
      eyes: face !== 'hurt' && face !== 'wink',
      eyesHurt: face === 'hurt',
      eyesWink: face === 'wink',
      mouth: face === 'calm',
      mouthHurt: face === 'hurt',
      mouthSmile: face === 'smile' || face === 'wink',
      sing: face === 'sing',
    }
    for (const [name, visible] of Object.entries(parts)) this.joints[name]?.setVisible(visible)
  }

  wince(ms = 380) {
    this.flashFace('hurt', ms)
  }

  /** Shows an expression for a moment. */
  flashFace(face: 'hurt' | 'wink', ms: number) {
    this.setFace(face)
    this.faceTimer = this.scene.time.delayedCall(ms, () => this.setFace('calm'))
  }

  /** Blinks now and then, forever. */
  blink() {
    this.scene.tweens.add({ targets: this.joints.eyes, scaleY: 0.08, duration: 70, yoyo: true })
    this.scene.time.delayedCall(Phaser.Math.Between(1800, 4800), () => this.blink())
  }

  /** Swings a body part back and forth, forever. */
  sway(joint: string, from: number, to: number, duration: number, delay = 0) {
    this.joints[joint].setRotation(from)
    this.scene.tweens.add({ targets: this.joints[joint], rotation: to, duration, delay, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
  }
}
