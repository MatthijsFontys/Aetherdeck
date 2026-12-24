import { sfx } from '../../sfx'
import type { BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { loop, rest, type Look } from './look'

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

const ROCK = [0xb9ad9c, 0x8f8578]
const RUNE = [0x4fe3da, 0xefffff]

/** A rock comes tumbling in from the side and jumps into its place. */
function toss(s: BattleScene, foe: Character, part: string, ms: number, height: number) {
  const rock = foe.limbs[part].setAlpha(1).setPosition(1900, height / 3)
  s.tweens.add({ targets: rock, x: 0, duration: ms })
  s.tweens.add({ targets: rock, rotation: { from: 7, to: 0 }, duration: ms, ease: 'Sine.out' })
  s.tweens.chain({ targets: rock, tweens: [{ y: -height, duration: ms * 0.6, ease: 'Quad.out' }, { y: 0, duration: ms * 0.4, ease: 'Quad.in' }] })
}

function thud(s: BattleScene, foe: Character, x: number, count: number) {
  const at = { x: foe.x + x, y: foe.y - 6 }
  s.burst('clod', at, count, { tint: ROCK, angle: { min: 210, max: 330 }, speed: { min: 80, max: 260 }, gravityY: 900, scale: { start: 0.3, end: 0.1 }, lifespan: 520 })
  s.burst('glow', at, count, { tint: 0xe9dfc4, x: { min: -50, max: 50 }, angle: { min: 180, max: 360 }, speed: { min: 40, max: 170 }, scale: { start: 0.5, end: 1.1 }, alpha: { start: 0.6, end: 0 }, lifespan: 520 })
}

/** Loose rocks tumble in and stack themselves up, from the feet to the head. Its eyes light up last. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  const { act, limbs, shadow } = foe
  const upper = ['armL', 'shoulderL', 'armR', 'shoulderR', 'head']
  for (const part of ['legL', 'legR', 'body', 'rune', 'eyes', ...upper]) limbs[part].setAlpha(0)
  shadow.setAlpha(0)
  await rest(s, delay)

  toss(s, foe, 'legL', 360, 160)
  s.time.delayedCall(80, () => toss(s, foe, 'legR', 360, 120))
  await rest(s, 230)
  s.tweens.add({ targets: shadow, alpha: 1, duration: 400 })
  toss(s, foe, 'body', 400, 420)
  await rest(s, 400)
  sfx('boom')
  s.cameras.main.shake(180, 0.004)
  thud(s, foe, 0, 12)
  s.tweens.add({ targets: act, scaleX: { from: 1.08, to: 1 }, scaleY: { from: 0.88, to: 1 }, duration: 260, ease: 'Back.out' })

  for (const part of ['armR', 'shoulderR']) toss(s, foe, part, 300, 260)
  await rest(s, 110)
  for (const part of ['armL', 'shoulderL']) toss(s, foe, part, 300, 260)
  await rest(s, 130)
  toss(s, foe, 'head', 330, 420)
  await rest(s, 330)
  thud(s, foe, 0, 6)
  s.tweens.add({ targets: act, scaleX: { from: 1.05, to: 1 }, scaleY: { from: 0.92, to: 1 }, duration: 240, ease: 'Back.out' })
  await rest(s, 130)

  sfx('castArcane')
  foe.pose({ eyes: { alpha: 1 }, rune: { alpha: 1 } }, 90)
  const rune = foe.jointPosition('rune')
  s.burst('glow', foe.jointPosition('eyes'), 2, { tint: RUNE[0], speed: 0, scale: { start: 1.8, end: 0.6 }, alpha: { start: 0.9, end: 0 }, lifespan: 380 })
  s.ring(rune, RUNE[0], 1.8)
  s.burst('spark', rune, 12, { tint: RUNE, speed: { min: 80, max: 280 }, scale: { start: 0.5, end: 0 }, lifespan: 500 })
  await rest(s, 180)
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
  s.burst('clod', at, 10, { tint: [0xb9ad9c, 0x8f8578], angle: { min: 210, max: 330 }, speed: { min: 120, max: 340 }, gravityY: 900, scale: { start: 0.3, end: 0.1 }, lifespan: 700 })
  s.burst('glow', at, 12, { tint: 0xe9dfc4, angle: { min: 180, max: 360 }, speed: { min: 30, max: 130 }, scale: { start: 0.5, end: 1.1 }, alpha: { start: 0.5, end: 0 }, lifespan: 700 })
  s.tweens.add({ targets: armL, rotation: -0.03, duration: 500, delay: 100, ease: 'Sine.inOut', onComplete: () => foe.sway('armL', -0.03, 0.045, 2300) })
  s.tweens.add({ targets: foe.act, x: 0, rotation: 0, duration: 600, delay: 120, ease: 'Sine.inOut' })
}

export const golem: Look = { rig: 'golem', scale: 0.287, height: 260, width: 240, middle: 130, remains: { texture: 'clod', tint: [0xb9ad9c, 0x8f8578, 0x7fae58] }, enter, live, attack: slam }
