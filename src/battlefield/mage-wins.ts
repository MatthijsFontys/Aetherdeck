import { sfx } from '../sfx'
import type { BattleScene } from './BattleScene'
import type { Character } from './Character'

/** He stands still. Only the wind moves what is loose. */
export function letTheWindBlow(s: BattleScene, mage: Character) {
  mage.sway('cape', -0.04, 0.05, 480)
  mage.sway('capeFar', -0.015, 0.03, 560, 120)
  mage.sway('skirt', -0.03, 0.06, 420, 60)
  mage.sway('hair', -0.1, 0.12, 360)
  mage.sway('hatTip', -0.05, 0.07, 500, 90)
  s.tweens.add({ targets: mage.joints.cape, scaleX: 1.05, scaleY: 0.95, duration: 670, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
  s.tweens.add({ targets: mage.joints.orb, scale: 1.07, duration: 900, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
  mage.blink()
}

/** The mage steps back, plants his staff once and looks up. He never doubted that he would win. */
export async function mageWins(s: BattleScene) {
  const { hero, victory } = s
  const half = (hero.x - victory.x) / 2

  // He straightens up and sets the staff upright.
  hero.pose({ staffArm: -0.27, head: 0.12 }, 170, 'Cubic.out')
  await s.pause(240)

  // One low glide back to the left. Both drawings are swapped halfway, where he is fastest.
  sfx('wind')
  hero.pose({ cape: { rotation: -0.22, scaleX: 0.9 } }, 120, 'Quad.in')
  await s.tween({ targets: hero.act, x: -half, rotation: 0.07, duration: 120, ease: 'Quad.in' })
  s.showVictory(true)
  const { joints, limbs, act } = victory
  joints.eyes.setVisible(false)
  joints.eyesShut.setVisible(true)
  limbs.head.setRotation(0.14)
  limbs.staffArm.setY(-44)
  limbs.cape.setRotation(-0.5).setScale(0.8, 0.95)
  limbs.capeFar.setScale(0.85, 1)
  act.setPosition(half, 0).setRotation(0.07)
  victory.pose({ cape: { rotation: -0.3, scaleX: 0.88 } }, 300, 'Sine.out')
  await s.tween({ targets: act, x: 0, rotation: 0, duration: 210, ease: 'Cubic.out' })
  await s.pause(130)

  // One tap with the staff. The magic does the rest.
  await s.tween({ targets: limbs.staffArm, y: 0, duration: 65, ease: 'Quad.in' })
  sfx('thud')
  s.openCircle()
  victory.pose({ cape: { rotation: 0.24, scaleX: 1.06, scaleY: 1 }, capeFar: { scaleX: 1.05 } }, 190, 'Quad.out')
  await s.pause(200)
  victory.pose({ cape: { rotation: 0, scaleX: 1 }, capeFar: { scaleX: 1 } }, 600, 'Sine.inOut')
  await s.pause(220)

  // Only now he looks up.
  joints.eyesShut.setVisible(false)
  joints.eyes.setVisible(true)
  limbs.eyes.setScale(1, 0.1)
  victory.pose({ eyes: { scaleY: 1 } }, 100, 'Quad.out')
  victory.pose({ head: 0 }, 220, 'Cubic.out')
}
