import { sfx } from '../../sfx'
import type { BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { missile } from '../spells'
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

const SPORES = [0xc65cf0, 0xd8ff6a]
const purple = mushrooms('mushroomPurple', SPORES)

/** The spores rise and fade, and never sink back. */
function liveWithSpores(s: BattleScene, foe: Character) {
  mushroom(s, foe)
  const { spores } = foe.joints
  const rise = 1500
  s.tweens.add({ targets: spores, y: { from: spores.y + 10, to: spores.y - 34 }, scale: { from: 0.92, to: 1.06 }, duration: rise, repeat: -1 })
  s.tweens.add({ targets: spores, alpha: { from: 0, to: 1 }, duration: rise / 2, ease: 'Sine.out', yoyo: true, repeat: -1 })
}

/** Squeezes its cap, and one spore flies up to where the card appears. */
async function puffSpores(s: BattleScene, foe: Character) {
  await s.tween({ targets: foe.act, scaleX: 1.14, scaleY: 0.8, duration: 240, ease: 'Quad.out' })
  sfx('puff')
  s.tweens.add({ targets: foe.act, scaleX: 1, scaleY: 1, duration: 420, ease: 'Back.out' })
  const { x, y } = foe.center
  s.burst('glow', { x, y: y - 50 }, 10, { tint: SPORES, angle: { min: 210, max: 330 }, speed: { min: 60, max: 200 }, scale: { start: 0.3, end: 0.7 }, alpha: { start: 0.9, end: 0 }, lifespan: 800 })
  await missile(s, 'glow', { x, y: y - 50 }, { x: 640, y: 330 }, { scale: 0.9, bend: -120, ms: 480, tint: [0xd8ff6a, 0xc65cf0], trail: 0.4 })
}

export const sporeMushroom: Look = { ...purple, live: liveWithSpores, special: puffSpores }
