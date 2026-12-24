import type Phaser from 'phaser'
import type { Enemy } from '../../combat/combat'
import { sfx } from '../../sfx'
import type { BattleScene, Point } from '../BattleScene'
import type { Character } from '../Character'

/** How an enemy looks and moves. What it does in a fight is in combat/enemies.ts. */
export interface Look {
  rig: string
  scale: number
  /** In stage units, from the ground to the top. The health bar floats above it. */
  height: number
  width: number
  /** Middle of the body, measured up from the ground. */
  middle: number
  /** What is left when it is beaten. */
  remains: { texture: string; tint?: number[] }
  /** How it comes into the fight, after `delay`. Without it, it drops out of the sky and bounces. */
  enter?: (s: BattleScene, foe: Character, delay: number) => Promise<void>
  /** Starts the movements that never stop. */
  live: (s: BattleScene, foe: Character) => void
  /** Ends when the blow lands. `blow` counts the hits of a combo, from 0. The caterpillar never attacks. */
  attack?: (s: BattleScene, foe: Character, blow: number) => Promise<void>
  /** Its own way to hide behind block, or to get stronger. */
  guard?: (s: BattleScene, foe: Character) => Promise<void>
  puff?: (s: BattleScene, foe: Character) => Promise<void>
  /** How it heals others, and itself. Ends when the magic reaches them. */
  tend?: (s: BattleScene, foe: Character, friends: Character[]) => Promise<void>
  /** What only this enemy does in its turn, such as a dust bath. */
  special?: (s: BattleScene, foe: Character) => Promise<void>
  /** How it turns into something else. The others are there, and it is gone, as soon as it calls `appear`. Ends when their health bars may show. */
  become?: (s: BattleScene, foe: Character, appear: () => Character[]) => Promise<void>
  /** What else you see when it gets health back. */
  healed?: (s: BattleScene, foe: Character) => void
  /** Just after it is beaten. `state` is what it showed last. */
  beaten?: (s: BattleScene, foe: Character, state?: string) => Promise<void>
  /** Something you can see on it that changes during the fight, such as the colour of the stag. */
  state?: {
    of: (enemy: Enemy) => string
    /** `before` is undefined when it enters the fight, so there is nothing to change from. */
    show: (s: BattleScene, foe: Character, now: string, before?: string) => void
  }
}

export const BUBBLES = { texture: 'bubble' }

/** Moves one body part back and forth, forever. With `hold` and `repeatDelay` it rests in between. */
export const loop = (s: BattleScene, foe: Character, part: string, props: object) =>
  s.tweens.add({ targets: foe.joints[part], ease: 'Sine.inOut', yoyo: true, repeat: -1, ...props })

/** Up and down in the air, while the shadow gets smaller and bigger. */
export function float(s: BattleScene, foe: Character, height: number, duration: number) {
  const { idle, shadow } = foe
  s.tweens.add({ targets: idle, y: -height, duration, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
  s.tweens.add({ targets: shadow, scaleX: shadow.scaleX * 0.86, scaleY: shadow.scaleY * 0.86, duration, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
}

/** A pause in an entrance. If the player leaves the fight it never ends, so the rest does not happen in the next fight. */
export function rest(s: BattleScene, ms: number) {
  return new Promise<void>((done) => {
    const stop = () => timer.remove()
    const timer = s.time.delayedCall(ms, () => {
      s.events.off('sleep', stop)
      done()
    })
    s.events.once('sleep', stop)
  })
}

/** Comes flying in from the side. */
export async function flyIn(s: BattleScene, foe: Character, delay: number) {
  foe.act.setPosition(620, -230).setRotation(-0.16)
  await s.pause(delay)
  s.tweens.add({ targets: foe.act, y: 0, duration: 850, ease: 'Sine.inOut' })
  await s.tween({ targets: foe.act, x: 0, rotation: 0, duration: 850, ease: 'Quad.out' })
}

/** Feet on the ground after a jump: flat for a moment, and then upright. */
export async function touchDown(s: BattleScene, foe: Character) {
  await s.tween({ targets: foe.act, y: 0, rotation: 0, scaleX: 1.16, scaleY: 0.8, duration: 60, ease: 'Quad.out' })
  await s.tween({ targets: foe.act, scaleX: 1, scaleY: 1, duration: 180, ease: 'Back.out' })
}

/** Something it owns flies in through the air, spins once, and ends exactly where that part belongs on its body. */
export async function catchPart(s: BattleScene, foe: Character, part: string, from: Point, height: number, duration: number) {
  const joint = foe.joints[part]
  const [drawn] = foe.limbs[part].list as Phaser.GameObjects.Image[]
  const flying = s.add.image(from.x, from.y, drawn.texture).setOrigin(-drawn.x / drawn.displayWidth, -drawn.y / drawn.displayHeight).setDepth(50)
  joint.setVisible(false)
  await s.tween({
    targets: { way: 0 }, way: 1, duration,
    onUpdate: (_: unknown, { way }: { way: number }) => {
      const hand = joint.getWorldTransformMatrix()
      flying.setPosition(from.x + (hand.tx - from.x) * way, from.y + (hand.ty - from.y) * way - height * 4 * way * (1 - way))
      flying.setRotation(hand.rotation + (1 - way) * Math.PI * 2).setScale(hand.scaleX * drawn.scaleX)
    },
  })
  flying.destroy()
  joint.setVisible(true)
}

/** Everyone keeps their own time, so a group never moves as one. */
export const ownPace = () => 0.85 + Math.random() * 0.4

/** Jumps at the mage and bounces back. */
export const jump = (height: number, sound: 'boing' | 'wind' = 'boing') => async (s: BattleScene, foe: Character) => {
  const reach = s.hero.x + 170 - foe.x
  await s.tween({ targets: foe.act, x: 23, scaleX: 1.16, scaleY: 0.82, duration: 230, ease: 'Quad.out' })
  sfx(sound)
  // A higher jump first goes up, so it can come down on the mage.
  if (height > 40) s.tweens.add({ targets: foe.act, y: -height, duration: 130, ease: 'Quad.out', yoyo: true })
  else s.tweens.add({ targets: foe.act, y: { from: 0, to: -height }, duration: 190, ease: 'Quad.in' })
  await s.tween({ targets: foe.act, x: reach, scaleX: 0.88, scaleY: 1.14, rotation: -0.3, duration: height > 40 ? 260 : 190, ease: 'Quad.in' })
  s.tweens.add({ targets: foe.act, x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, duration: 420, ease: 'Back.out' })
}
