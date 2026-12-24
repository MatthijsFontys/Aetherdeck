import Phaser from 'phaser'
import { sfx } from '../../sfx'
import { GROUND, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { loop, type Look } from './look'

function live(s: BattleScene, foe: Character) {
  loop(s, foe, 'foot', { scaleX: 1.03, duration: 520 })
  loop(s, foe, 'body', { scaleY: 1.022, duration: 780 })
  foe.sway('shell', -0.02, 0.03, 780, 120)
  foe.sway('plume', -0.1, 0.08, 620)
  loop(s, foe, 'lance', { rotation: 0.035, duration: 780 })
  // It looks around with its eyes, and nods now and then.
  loop(s, foe, 'eyeStalks', { rotation: { from: 0.07, to: -0.13 }, duration: 240, hold: 1100, repeatDelay: 900 })
  loop(s, foe, 'head', { rotation: -0.06, duration: 300, delay: 1500, hold: 600, repeatDelay: 2400 })
  loop(s, foe, 'ward', { scale: 1.03, alpha: 0.75, duration: 700 })
}

/** The shell as a wheel, in the units of the drawing: its middle, seen from the point where the shell turns, and how far it hangs above the ground. */
const HUB = new Phaser.Math.Vector2(-2, -200)
const SHELL_LIFT = 48
const WHEEL_RADIUS = 60
/** Here it brakes, and the wheel stops turning. */
const BRAKE = 62
/** Left edge of the bare body in the drawing. */
const BODY_LEFT = -394

/** The shell comes rolling in and brakes. Then the snail unfolds, with its helmet and lance up. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  const { act, limbs } = foe
  const flesh = limbs.body.first as Phaser.GameObjects.Image
  /** 0 is a wheel, 1 is a snail. */
  const unfold = (t: number) => {
    const long = 0.4 + 0.6 * t
    flesh.setScale(flesh.scaleY * long, flesh.scaleY).setX(BODY_LEFT * long).setVisible(t > 0)
    limbs.foot.setScale(long, 1).setAlpha(t > 0 ? 1 : 0)
    limbs.shell.setPosition(0, SHELL_LIFT * (1 - t))
  }
  const roll = () => {
    const turn = Math.max(0, act.x - BRAKE) / WHEEL_RADIUS
    const hub = HUB.clone().rotate(turn)
    limbs.shell.setRotation(turn).setPosition(HUB.x - hub.x, HUB.y - hub.y + SHELL_LIFT)
  }
  act.x = 540
  unfold(0)
  roll()
  limbs.neck.setAlpha(0).setScale(0.4).setPosition(80, 10)
  limbs.eyeStalks.setScale(1, 0.1).setAlpha(0)
  limbs.lance.setRotation(-1)
  await s.pause(delay)

  sfx('wind')
  await s.tween({ targets: act, x: BRAKE, duration: 360, onUpdate: roll })
  roll()
  s.burst('petal', { x: foe.x - 20, y: GROUND - 6 }, 18, { tint: [0x86ff62, 0xa4ff70, 0x5fd64a], angle: { min: 190, max: 245 }, speed: { min: 160, max: 480 }, gravityY: 900, rotate: { start: 0, end: 400 }, scale: { start: 0.55, end: 0.25 }, lifespan: 620 })
  await s.tween({ targets: act, x: -20, rotation: -0.14, duration: 130, ease: 'Quad.out' })
  await s.tween({ targets: act, x: 0, rotation: 0, duration: 120, ease: 'Sine.inOut' })

  sfx('blocked')
  s.tweens.addCounter({ from: 0, to: 1, duration: 200, ease: 'Back.out', onUpdate: (tween) => unfold(tween.getValue() ?? 1) })
  limbs.neck.setAlpha(1)
  foe.pose({ neck: { x: 0, y: 0, scaleX: 1, scaleY: 1 } }, 230, 'Back.out')
  foe.pose({ eyeStalks: { scaleY: 1, alpha: 1 } }, 220, 'Back.out', 150)
  foe.pose({ lance: 0 }, 260, 'Back.out', 130)
  await s.pause(400)
}

/** Pulls itself together, and then slides at the mage with its lance forward. */
async function joust(s: BattleScene, foe: Character) {
  foe.pose({ lance: { x: 25, y: 7 }, eyeStalks: { scaleY: 0.72, rotation: 0.12 }, plume: -0.1 }, 260, 'Quad.out')
  await s.tween({ targets: foe.act, x: 34, scaleX: 0.88, scaleY: 1.06, duration: 330, ease: 'Quad.out' })
  sfx('wind')
  s.burst('glow', { x: foe.x + 100, y: foe.y - 6 }, 8, { tint: 0xf1ead2, angle: { min: 190, max: 250 }, speed: { min: 20, max: 90 }, scale: { start: 0.3, end: 0.8 }, alpha: { start: 0.5, end: 0 }, lifespan: 500 })
  foe.pose({ plume: 0.35, eyeStalks: { scaleY: 1, rotation: 0.25 } }, 200, 'Quad.out')
  await s.tween({ targets: foe.act, x: s.hero.x + 190 - foe.x, scaleX: 1.1, scaleY: 0.95, duration: 340, ease: 'Quad.in' })
  foe.pose({ lance: { x: -75, y: -21 } }, 80, 'Quad.out')
  await s.pause(70)
  sfx('slash')
  foe.relax(300, 170)
  s.tweens.add({ targets: foe.act, x: 0, scaleX: 1, scaleY: 1, duration: 560, delay: 130, ease: 'Sine.inOut' })
}

/** Hides its eyes in the helmet while the shell gets a new layer of light. */
async function hide(s: BattleScene, foe: Character) {
  foe.pose({ eyeStalks: { scaleY: 0.45 }, head: { rotation: -0.08, y: 14 }, lance: { x: 22, y: 6 } }, 130, 'Back.out')
  await s.pause(130)
  foe.joints.ward.setVisible(true)
  foe.limbs.ward.setAlpha(0).setScale(0.8)
  foe.pose({ ward: { scaleX: 1, scaleY: 1, alpha: 1 }, shell: { scaleX: 1.06, scaleY: 1.06 } }, 230, 'Back.out')
  s.shine(foe)
  await s.pause(330)
  foe.relax(300, 0, 'Back.out')
  await s.pause(200)
}

export const snail: Look = {
  rig: 'snail', scale: 0.235, height: 165, width: 185, middle: 78,
  remains: { texture: 'spark', tint: [0xc3d5e8, 0x86a1c2, 0xf2c063] },
  enter,
  live,
  attack: joust,
  guard: hide,
  // The light stays around its shell for as long as it has block.
  state: { of: ({ block }) => (block ? 'safe' : 'open'), show: (_, foe, now) => void foe.joints.ward.setVisible(now === 'safe') },
}
