import { sfx } from '../../sfx'
import { GROUND, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { missile } from '../spells'
import { jump, ownPace, touchDown, type Look } from './look'

/** They stand last in their group. */
const LATE = ['mushroomGold', 'mushroomPurple']

function mushroom(s: BattleScene, foe: Character) {
  const pace = ownPace()
  s.tweens.add({ targets: foe.idle, scaleX: 1.025, scaleY: 0.965, duration: 700 * pace, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
  foe.sway('cap', -0.045, 0.055, 1500 * pace)
  foe.sway('armL', -0.12, 0.16, 900 * pace)
  foe.sway('armR', 0.14, -0.12, 1050 * pace)
}

/** A small button comes up in the grass, and pops out full-grown. The last one first looks at the others, and hurries. */
const sprout = (colors: number[], late: boolean) => async (s: BattleScene, foe: Character, delay: number) => {
  const { act, limbs, shadow } = foe
  const tucked = ['footL', 'footR', 'armL', 'armR', 'spores'].filter((name) => limbs[name])
  for (const name of tucked) limbs[name].setScale(0)
  act.setScale(0)
  shadow.setAlpha(0)
  await s.pause(delay)
  const grass = { x: foe.x, y: GROUND - 4 }
  s.burst('clod', grass, 6, { tint: [0xb87a4d, 0x8fcf5a], x: { min: -20, max: 20 }, angle: { min: 215, max: 325 }, speed: { min: 60, max: 200 }, gravityY: 900, scale: { start: 0.2, end: 0.08 }, lifespan: 420 })
  await s.tween({ targets: act, scaleX: 0.52, scaleY: 0.42, duration: 110, ease: 'Back.out' })
  if (late) {
    foe.pose({ body: -0.2, cap: -0.12, eyes: { x: -16 } }, 60, 'Quad.out')
    await s.pause(150)
  } else await s.pause(50)

  sfx('boing')
  s.burst('glow', grass, 14, { tint: colors, x: { min: -30, max: 30 }, angle: { min: 180, max: 360 }, speed: { min: 60, max: 190 }, scale: { start: 0.35, end: 0.8 }, alpha: { start: 0.85, end: 0 }, lifespan: 420 })
  foe.pose(Object.fromEntries(tucked.map((name) => [name, { scaleX: 1, scaleY: 1 }])), 150, 'Back.out')
  foe.pose({ body: 0, cap: 0, eyes: { x: 0 } }, 110)
  s.tweens.add({ targets: shadow, alpha: 1, duration: 200 })
  await s.tween({ targets: act, y: -52, scaleX: 0.86, scaleY: 1.2, duration: 120, ease: 'Quad.out' })
  await s.tween({ targets: act, y: 0, duration: 100, ease: 'Quad.in' })
  await touchDown(s, foe)
}

export const mushrooms = (rig: string, colors: number[]): Look => ({
  rig, scale: 0.26, height: 131, width: 124, middle: 66, remains: { texture: 'glow', tint: colors },
  enter: sprout(colors, LATE.includes(rig)),
  live: mushroom,
  attack: jump(110),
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
