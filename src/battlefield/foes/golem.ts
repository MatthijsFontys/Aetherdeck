import { sfx } from '../../sfx'
import type { BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { loop, type Look } from './look'

function live(s: BattleScene, foe: Character) {
  loop(s, foe, 'body', { scaleY: 1.012, y: '-=6', duration: 2100 })
  loop(s, foe, 'rune', { alpha: 0.45, duration: 1500 })
  foe.sway('head', -0.03, 0.035, 2900)
  foe.sway('armL', -0.03, 0.045, 2300)
  foe.sway('armR', 0.035, -0.03, 2500)
  foe.sway('grassL', -0.06, 0.08, 1700)
  foe.sway('grassR', -0.08, 0.06, 1900, 300)
  foe.sway('grassHead', -0.07, 0.07, 1500, 150)
}

/** Walks up slowly, lifts its arm and slams the ground. */
async function slam(s: BattleScene, foe: Character) {
  const { armL, fistL } = foe.joints
  s.tweens.killTweensOf(armL) // it sways again after the blow
  s.tweens.add({ targets: armL, rotation: 1.15, duration: 430, ease: 'Quad.out' })
  s.tweens.add({ targets: fistL, rotation: 0.45, duration: 430, ease: 'Quad.out' })
  await s.tween({ targets: foe.act, x: s.hero.x + 265 - foe.x, rotation: 0.07, duration: 460, ease: 'Sine.inOut' })
  s.tweens.add({ targets: armL, rotation: -0.08, duration: 130, ease: 'Quad.in' })
  s.tweens.add({ targets: fistL, rotation: 0, duration: 130, ease: 'Quad.in' })
  await s.tween({ targets: foe.act, x: '-=45', rotation: -0.1, duration: 130, ease: 'Quad.in' })
  sfx('boom')
  s.cameras.main.shake(260, 0.006)
  const at = { x: s.hero.x + 90, y: foe.y - 4 }
  s.burst('shard', at, 10, { tint: [0xb9ad9c, 0x8f8578], angle: { min: 210, max: 330 }, speed: { min: 120, max: 340 }, gravityY: 900, scale: { start: 0.3, end: 0.1 }, lifespan: 700 })
  s.burst('glow', at, 12, { tint: 0xe9dfc4, angle: { min: 180, max: 360 }, speed: { min: 30, max: 130 }, scale: { start: 0.5, end: 1.1 }, alpha: { start: 0.5, end: 0 }, lifespan: 700 })
  s.tweens.add({ targets: armL, rotation: -0.03, duration: 500, delay: 100, ease: 'Sine.inOut', onComplete: () => foe.sway('armL', -0.03, 0.045, 2300) })
  s.tweens.add({ targets: foe.act, x: 0, rotation: 0, duration: 600, delay: 120, ease: 'Sine.inOut' })
}

export const golem: Look = { rig: 'golem', scale: 0.287, height: 260, width: 240, middle: 130, remains: { texture: 'shard', tint: [0xb9ad9c, 0x8f8578, 0x7fae58] }, live, attack: slam }
