import { sfx } from '../../sfx'
import { GROUND, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { strike } from '../spells'
import { float, loop, type Look } from './look'

const STORM = [0xffe27a, 0xb79bff, 0xffffff]
/** The lightning on its wings, while it aims at you. */
const CHARGE = ['charge', 'chargeTip', 'chargeL', 'chargeTipL']

function live(s: BattleScene, foe: Character) {
  float(s, foe, 12, 420)
  loop(s, foe, 'wingR', { rotation: { from: -0.08, to: 0.45 }, duration: 210 })
  loop(s, foe, 'wingL', { rotation: { from: -0.08, to: 0.45 }, duration: 210 })
  loop(s, foe, 'wingTipR', { rotation: { from: -0.12, to: 0.22 }, duration: 210, delay: 70 })
  loop(s, foe, 'wingTipL', { rotation: { from: -0.12, to: 0.22 }, duration: 210, delay: 70 })
  loop(s, foe, 'head', { rotation: { from: 0.03, to: -0.05 }, duration: 120, delay: 600, hold: 800, repeatDelay: 1000 })
  foe.sway('tail', -0.06, 0.08, 640)
  foe.sway('talons', -0.06, 0.08, 520)
  for (const sparks of ['sparks', 'sparksL']) loop(s, foe, sparks, { scale: { from: 0.6, to: 1 }, alpha: { from: 0.2, to: 1 }, duration: 330 })
  for (const charge of CHARGE) loop(s, foe, charge, { alpha: 0.6, duration: 160 })
}

const FOLDED = { wingR: 0.6, wingL: 0.7, wingTipR: 0.95, wingTipL: 0.9, talons: -0.6, head: 0.2, tail: 0.1 }
const BRAKING = { wingR: 0.05, wingL: 0.05, wingTipR: 0.15, wingTipL: 0.15, talons: 0.45, head: 0.1 }

/** Falls out of the sky with folded wings, and brakes just above the grass. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  const { act, limbs } = foe
  act.setPosition(330, -620).setRotation(-0.75)
  for (const [name, angle] of Object.entries(FOLDED)) limbs[name].setRotation(angle)
  await s.pause(delay)
  sfx('wind')
  await s.tween({ targets: act, x: 14, y: 34, duration: 330, ease: 'Quad.in' })

  foe.pose(BRAKING, 80, 'Quad.out')
  s.burst('petal', { x: foe.x, y: GROUND - 6 }, 22, { tint: [0x9be86a, 0xc8f56a], x: { min: -50, max: 50 }, angle: { min: 180, max: 360 }, speed: { min: 120, max: 430 }, gravityY: 620, rotate: { start: 0, end: 300 }, scale: { start: 0.55, end: 0.2 }, lifespan: 620 })
  s.tweens.add({ targets: act, rotation: 0.24, duration: 110, ease: 'Quad.out' })
  await s.tween({ targets: act, x: -10, y: -58, duration: 230, ease: 'Quad.out' })
  foe.relax(300)
  await s.tween({ targets: act, x: 0, y: 0, rotation: 0, duration: 300, ease: 'Sine.inOut' })
}

/** Spreads its wings and calls the lightning, that marks a card in your hand. */
async function aim(s: BattleScene, foe: Character) {
  foe.pose({ wingR: -0.12, wingL: -0.12, head: 0.1 }, 220, 'Quad.out')
  await s.tween({ targets: foe.act, y: -34, rotation: 0.1, duration: 260, ease: 'Quad.out' })
  sfx('hitLightning')
  strike(s, foe.center)
  s.flashColor(0xd9c8ff, 0.22)
  s.burst('spark', foe.center, 10, { tint: STORM, speed: { min: 90, max: 280 }, scale: { start: 0.6, end: 0 }, lifespan: 450 })
  s.tweens.add({ targets: foe.act, y: 0, rotation: 0, duration: 380, ease: 'Sine.inOut' })
  foe.relax(300, 60)
  await s.pause(300)
}

/** Folds its wings and falls on the mage. Without its lightning it is only half a dive, and a second one starts close to him. */
async function dive(s: BattleScene, foe: Character, blow: number) {
  const reach = s.hero.x + 150 - foe.x
  const charged = foe.state === 'charged'
  foe.pose({ wingR: -0.12, wingL: -0.12, talons: -0.2 }, 260, 'Quad.out')
  await s.tween({ targets: foe.act, x: blow ? reach + 80 : 46, y: charged ? -150 : -70, rotation: 0.1, duration: blow ? 200 : 330, ease: 'Quad.out' })
  sfx('wind')
  foe.pose(FOLDED, 140, 'Quad.in')
  await s.tween({ targets: foe.act, x: reach, y: -20, rotation: -0.4, duration: blow ? 130 : charged ? 230 : 300, ease: 'Quad.in' })
  foe.pose(BRAKING, 70, 'Quad.out')
  s.tweens.add({ targets: foe.act, rotation: 0.25, duration: 80 })
  await s.pause(60)
  sfx('slash')
  if (charged) {
    strike(s, s.hero.center)
    s.flashColor(0xd9c8ff, 0.3)
  }
  s.tweens.add({ targets: foe.act, x: 0, y: 0, rotation: 0, duration: 560, delay: 150, ease: 'Sine.inOut' })
  foe.relax(360, 200)
}

/** The lightning goes out when you play the marked card, and that is a relief you can see. */
function charge(s: BattleScene, foe: Character, now: string, before?: string) {
  const charged = now === 'charged'
  for (const part of CHARGE) foe.joints[part].setVisible(charged)
  if (charged || !before) return
  sfx('shatter')
  s.burst('spark', foe.center, 9, { tint: STORM, speed: { min: 60, max: 220 }, gravityY: 500, scale: { start: 0.55, end: 0 }, lifespan: 600 })
}

export const falcon: Look = {
  rig: 'falcon', scale: 0.232, height: 215, width: 180, middle: 95,
  remains: { texture: 'petal', tint: [0x5a6fb5, 0x8a6fd8, 0xffd84a] },
  enter,
  live,
  attack: dive,
  special: aim,
  state: { of: ({ step, foiled }) => (step % 2 === 0 && !foiled ? 'charged' : 'calm'), show: charge }, // it dives every other turn
}
