import { sfx } from '../../sfx'
import { GROUND, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { loop, type Look } from './look'

const EARTH = [0xb87a4d, 0x8a5538, 0xdba46b]
const LEAVES = [0x86c045, 0xb5dd55, 0xf8cd55]

function live(s: BattleScene, foe: Character) {
  loop(s, foe, 'body', { scaleY: 1.014, duration: 1300 })
  foe.sway('crownL', -0.03, 0.025, 1500)
  foe.sway('crownR', 0.025, -0.03, 1700)
  foe.sway('crownBack', -0.015, 0.02, 1900)
  foe.sway('armL', -0.03, 0.045, 1200)
  foe.sway('armR', 0.035, -0.04, 1350)
  foe.sway('handL', -0.05, 0.06, 900)
  foe.sway('handR', 0.07, -0.07, 1000)
  foe.sway('beard', -0.03, 0.03, 1100)
  // The bird hops in its nest, two times and then a rest.
  loop(s, foe, 'bird', { y: '-=9', duration: 110, ease: 'Quad.out', repeatDelay: 1500 })
}

function dirt(s: BattleScene, x: number, count: number) {
  s.burst('clod', { x, y: GROUND - 6 }, count, { tint: EARTH, angle: { min: 225, max: 315 }, speed: { min: 80, max: 300 }, gravityY: 900, rotate: { start: 0, end: 260 }, scale: { start: 0.24, end: 0.08 }, lifespan: 560 })
}

/** Shoots up out of the ground, like a tree that grows in one second. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  foe.act.setScale(0)
  await s.pause(delay)
  sfx('puff')
  for (const x of [foe.x - 50, foe.x + 50]) dirt(s, x, 8)
  s.cameras.main.shake(400, 0.002)
  s.tweens.add({ targets: foe.act, scaleX: 1, duration: 760, ease: 'Back.out' })
  await s.tween({ targets: foe.act, scaleY: 1, duration: 620, ease: 'Back.out' })
}

/** Slams the ground, and a root shoots up under the mage. A tree does not walk. */
async function slam(s: BattleScene, foe: Character, blow: number) {
  const quick = blow > 0
  foe.pose({ armL: 1.1, handL: 0.3, body: 0.02 }, quick ? 200 : 320, 'Quad.out')
  await s.pause(quick ? 210 : 360)
  foe.pose({ armL: -0.12, handL: -0.1, body: -0.025 }, 110, 'Quad.in')
  await s.pause(110)
  sfx('boom')
  s.cameras.main.shake(160, 0.004)
  dirt(s, foe.x - 105, 8)
  s.burst('petal', { x: foe.x, y: foe.center.y - 90 }, 5, { tint: LEAVES, x: { min: -90, max: 90 }, speedY: { min: 20, max: 90 }, speedX: { min: -40, max: 40 }, rotate: { start: 0, end: 200 }, scale: { start: 0.5, end: 0.3 }, lifespan: 900 })
  // You see the root coming, under the grass.
  const steps = 5
  for (let i = 1; i <= steps; i++) {
    await s.pause(38)
    dirt(s, foe.x - 105 + ((s.hero.x + 34 - (foe.x - 105)) * i) / steps, 4)
  }
  spike(s, s.hero.x + 34)
  foe.relax(420, 60)
  await s.pause(60)
}

/** The tip of a root, that pulls itself back into the ground. */
function spike(s: BattleScene, x: number) {
  const root = s.add.image(x, GROUND + 8, 'root').setOrigin(0.5, 1).setDepth(45)
  const { scaleY } = root.setDisplaySize(62, 150)
  root.scaleY = 0
  s.tweens.chain({
    targets: root,
    tweens: [
      { scaleY, duration: 70, ease: 'Back.out' },
      { scaleY: 0, duration: 200, delay: 170, ease: 'Quad.in', onComplete: () => root.destroy() },
    ],
  })
}

/** Stabs one of its roots into the ground, on its way to your hand. */
async function bind(s: BattleScene, foe: Character) {
  foe.pose({ rootL: 0.45, handL: 0.2 }, 200, 'Quad.out')
  await s.pause(230)
  foe.pose({ rootL: -0.06, handL: 0 }, 90, 'Quad.in')
  await s.pause(90)
  sfx('puff')
  dirt(s, foe.x - 100, 9)
  foe.relax(300, 100)
}

/** Light flows from its roots into its leaves. */
async function drink(s: BattleScene, foe: Character, friends: Character[]) {
  const { heal } = foe.joints
  heal.setVisible(true)
  foe.limbs.heal.setAlpha(0)
  sfx('castArcane')
  foe.pose({ armL: 0.35, armR: -0.3, handL: 0.3, handR: -0.3 }, 380, 'Quad.out')
  foe.pose({ heal: { alpha: 1 } }, 400)
  await s.tween({ targets: foe.act, scaleX: 1.02, scaleY: 1.03, duration: 420, ease: 'Sine.out' })
  for (const { center } of friends) s.ring(center, 0xc8ff8a, 1.6)
  s.tweens.add({ targets: foe.act, scaleX: 1, scaleY: 1, duration: 420, ease: 'Sine.inOut' })
  s.tweens.add({ targets: foe.limbs.heal, alpha: 0, duration: 600, delay: 100, onComplete: () => heal.setVisible(false) })
  foe.pose({ armL: 0, armR: 0, handL: 0, handR: 0 }, 420, 'Sine.inOut', 60)
}

export const oak: Look = {
  rig: 'oak', scale: 0.285, height: 265, width: 251, middle: 125,
  remains: { texture: 'petal', tint: [0xa8693a, 0x86c045, 0xf8cd55] },
  enter,
  live,
  attack: slam,
  special: bind,
  tend: drink,
}
