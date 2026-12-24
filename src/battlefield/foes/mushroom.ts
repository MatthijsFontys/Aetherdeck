import type { BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { jump, ownPace, type Look } from './look'

function mushroom(s: BattleScene, foe: Character) {
  const pace = ownPace()
  s.tweens.add({ targets: foe.idle, scaleX: 1.025, scaleY: 0.965, duration: 700 * pace, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
  foe.sway('cap', -0.045, 0.055, 1500 * pace)
  foe.sway('armL', -0.12, 0.16, 900 * pace)
  foe.sway('armR', 0.14, -0.12, 1050 * pace)
}

export const mushrooms = (rig: string, colors: number[]): Look => ({
  rig, scale: 0.26, height: 131, width: 124, middle: 66, remains: { texture: 'glow', tint: colors }, live: mushroom, attack: jump(110),
})
