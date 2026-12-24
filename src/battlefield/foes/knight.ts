import { stanceOf, type Stance } from '../../combat/enemies'
import { sfx } from '../../sfx'
import { GROUND, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { loop, type Look } from './look'

const GOLD = [0xffe27a, 0xfff6cf]
const SHIELD_UP = { armSword: 0, foreSword: 0, sword: 0, pauldronR: 0, armShield: 0, shield: 0, pauldronL: 0, body: 0 }
const SWORD_UP = { armSword: -1.676, foreSword: -1.606, sword: 1.571, pauldronR: -0.785, armShield: 0.803, shield: -0.489, pauldronL: -0.349 }
/** The end of a blow, straight in front of it. */
const SWUNG = { armSword: -4.73, foreSword: -0.244, sword: 1.065, pauldronR: -0.524 }

function live(s: BattleScene, foe: Character) {
  loop(s, foe, 'body', { scaleY: 1.014, duration: 1000 })
  foe.sway('cape', -0.03, 0.035, 1300)
  foe.sway('tabard', -0.04, 0.04, 950)
  foe.sway('armShield', -0.02, 0.025, 1000)
  foe.sway('armSword', -0.02, 0.02, 1100)
  foe.sway('plume', -0.08, 0.07, 700)
  loop(s, foe, 'head', { rotation: { from: 0.02, to: -0.05 }, duration: 320, delay: 800, hold: 1100, repeatDelay: 1700 })
  loop(s, foe, 'openGlow', { scale: 1.06, alpha: 0.75, duration: 480 })
}

/** Heavy steps, with a small bounce on each. */
function march(s: BattleScene, foe: Character, x: number, ms: number, steps: number) {
  const stride = ms / steps
  for (const [leg, turn] of [['legL', 0.22], ['legR', -0.22]] as const) foe.pose({ [leg]: { rotation: turn, yoyo: true, repeat: steps / 2 - 1 } }, stride)
  s.tweens.add({ targets: foe.act, y: -9, duration: stride / 2, ease: 'Sine.out', yoyo: true, repeat: steps - 1 })
  return s.tween({ targets: foe.act, x, duration: ms, ease: 'Sine.inOut' })
}

/** Walks onto the meadow. Its armour is too heavy to fall out of the sky. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  foe.act.x = 520
  await s.pause(delay)
  await march(s, foe, 0, 1000, 6)
}

/** Lifts its sword, so the hole in its armour is open. */
async function raise(s: BattleScene, foe: Character) {
  foe.state = 'sword' satisfies Stance
  foe.pose({ body: 0.03 }, 160, 'Quad.out')
  await s.pause(140)
  sfx('wind')
  foe.pose(SWORD_UP, 380, 'Back.out')
  foe.joints.openGlow.setVisible(true)
  foe.limbs.openGlow.setAlpha(0)
  foe.pose({ openGlow: { alpha: 1 }, body: 0 }, 260, 'Quad.out', 160)
  await s.pause(380)
  sfx('relic')
  const { x, y } = foe.center
  s.floatText({ x, y: y - 40 }, 'Sword up!', '#ffe27a', 34)
  s.burst('spark', { x: foe.x - 2, y: y - 22 }, 10, { tint: GOLD, speed: { min: 60, max: 240 }, scale: { start: 0.5, end: 0 }, lifespan: 600 })
  await s.pause(260)
}

/** Marches up to the mage and brings its sword down on him. */
async function strike(s: BattleScene, foe: Character) {
  await march(s, foe, s.hero.x + 215 - foe.x, 560, 4)
  foe.pose({ body: 0.06, armSword: -1.45 }, 170, 'Quad.out')
  await s.pause(190)
  sfx('slash')
  foe.pose({ ...SWUNG, body: -0.07 }, 170, 'Quad.in')
  await s.tween({ targets: foe.act, x: '-=26', duration: 170, ease: 'Quad.in' })
  sfx('boom')
  s.burst('clod', { x: s.hero.x + 50, y: GROUND - 6 }, 7, { tint: [0xb87a4d, 0x8fcf5a], angle: { min: 225, max: 315 }, speed: { min: 90, max: 280 }, gravityY: 900, scale: { start: 0.22, end: 0.08 }, lifespan: 500 })
  void s.pause(160).then(() => march(s, foe, 0, 480, 4))
}

/** Hides behind its shield again. */
function lower(s: BattleScene, foe: Character, now: string, before?: string) {
  if (!before || now !== ('shield' satisfies Stance)) return
  foe.pose(SHIELD_UP, 340, 'Quad.inOut', 120)
  s.tweens.add({ targets: foe.limbs.openGlow, alpha: 0, duration: 200, onComplete: () => foe.joints.openGlow.setVisible(false) })
  s.time.delayedCall(420, () => {
    sfx('blocked')
    const { x, y } = foe.center
    s.ring({ x: x - 34, y }, 0xbfe6ff, 1.2)
    s.floatText({ x, y: y - 40 }, 'Shield up!', '#a9dcff', 34)
  })
}

export const knight: Look = {
  rig: 'knight', scale: 0.28, height: 272, width: 180, middle: 130,
  remains: { texture: 'clod', tint: [0xc9c3b8, 0x9b938a, 0x4fa7a8] },
  enter,
  live,
  attack: strike,
  special: raise,
  state: { of: (enemy) => stanceOf(enemy)!, show: lower },
}
