import { sfx } from '../../sfx'
import type { BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { missile } from '../spells'
import { loop, ownPace, type Look } from './look'

const DEW = [0xc8ff8a, 0xfff3a0, 0xffffff]

// ---------------------------------------------------------------- Daisy

function daisyLives(s: BattleScene, foe: Character) {
  const pace = ownPace()
  // She rocks along to a song in her head.
  foe.sway('body', -0.035, 0.04, 620 * pace)
  foe.sway('head', 0.05, -0.06, 620 * pace, 140)
  foe.sway('skirt', -0.05, 0.05, 620 * pace, 220)
  foe.sway('skirtBack', 0.04, -0.04, 620 * pace, 220)
  loop(s, foe, 'petals', { rotation: 0.07, duration: 180, delay: 900, hold: 90, repeatDelay: 1700 * pace })
  loop(s, foe, 'glow', { y: '-=16', scale: 1.14, duration: 540 })
}

/** Lifts her light, and a drop of it flies to everyone she heals. */
async function tend(s: BattleScene, foe: Character, friends: Character[]) {
  foe.pose({ armL: 0.12, armR: 0.12, head: 0.08, glow: { scaleX: 1.6, scaleY: 1.6, y: -30 } }, 240, 'Back.out')
  sfx('relic')
  await s.tween({ targets: foe.act, y: -14, scaleY: 1.05, duration: 240, ease: 'Quad.out' })
  const from = foe.jointPosition('glow')
  s.ring(from, 0xd8ff9a, 0.6)
  await Promise.all(friends.map((friend) => missile(s, 'glow', from, { x: friend.center.x, y: friend.center.y }, { scale: 0.5, bend: -120, ms: 320, tint: DEW, trail: 0.4 })))
  foe.relax(300, 80)
  s.tweens.add({ targets: foe.act, y: 0, scaleY: 1, duration: 320, delay: 40, ease: 'Bounce.out' })
}

/** Alone, she throws the light at the mage. */
async function toss(s: BattleScene, foe: Character) {
  foe.pose({ body: 0.12, armL: 0.25, armR: 0.2, head: 0.05 }, 210, 'Quad.out')
  await s.tween({ targets: foe.act, x: 14, duration: 240, ease: 'Quad.out' })
  sfx('castArcane')
  foe.pose({ body: -0.12, armL: -0.3, armR: -0.2, head: -0.06 }, 110, 'Quad.in')
  s.tweens.add({ targets: foe.act, x: -18, duration: 110, ease: 'Quad.in' })
  await s.pause(80)
  const from = foe.jointPosition('glow')
  foe.limbs.glow.setAlpha(0)
  await missile(s, 'glow', from, s.hero.center, { scale: 0.75, bend: -110, ms: 340, tint: DEW, trail: 0.6 })
  s.burst('spark', s.hero.center, 10, { tint: DEW, speed: { min: 90, max: 280 } })
  foe.relax(340, 60)
  s.tweens.add({ targets: foe.act, x: 0, duration: 340, delay: 60, ease: 'Sine.inOut' })
  s.tweens.add({ targets: foe.limbs.glow, alpha: 1, duration: 300, delay: 460 }) // a new one grows
}

export const daisy: Look = {
  rig: 'daisy', scale: 0.243, height: 135, width: 75, middle: 66,
  remains: { texture: 'petal', tint: [0xffffff, 0xfff0b0] },
  live: daisyLives,
  attack: toss,
  tend,
}

// ---------------------------------------------------------------- Rose

function roseLives(s: BattleScene, foe: Character) {
  const pace = ownPace()
  // Two quick steps on the spot and a rest, like a fencer.
  s.tweens.add({ targets: foe.idle, y: -7, duration: 120, ease: 'Quad.out', yoyo: true, repeat: -1, repeatDelay: 520 * pace })
  s.tweens.add({ targets: foe.idle, x: -8, duration: 560 * pace, ease: 'Sine.inOut', yoyo: true, repeat: -1, hold: 300 })
  foe.sway('body', -0.02, 0.035, 560 * pace)
  foe.sway('skirt', -0.05, 0.07, 480 * pace)
  foe.sway('skirtBack', -0.06, 0.05, 520 * pace)
  foe.sway('armR', -0.09, 0.07, 600 * pace)
  loop(s, foe, 'rapier', { rotation: { from: 0.03, to: -0.13 }, duration: 130, delay: 500, hold: 120, repeatDelay: 1200 * pace })
  loop(s, foe, 'head', { rotation: -0.05, duration: 220, delay: 1200, hold: 800, repeatDelay: 1600 * pace })
}

/** Leans back, and lunges with her blade level. */
async function lunge(s: BattleScene, foe: Character) {
  foe.pose({ body: 0.08, armL: 0.25, rapier: -0.1, head: -0.05, armR: -0.12 }, 210, 'Quad.out')
  await s.tween({ targets: foe.act, x: 24, scaleY: 0.96, duration: 240, ease: 'Quad.out' })
  sfx('wind')
  foe.pose({ body: -0.12, armL: -0.02, rapier: -0.12, head: 0.08, armR: 0.25, skirt: 0.1, skirtBack: 0.12 }, 170, 'Quad.in')
  s.tweens.add({ targets: foe.act, y: -16, duration: 105, ease: 'Sine.out', yoyo: true })
  await s.tween({ targets: foe.act, x: s.hero.x + 112 - foe.x, scaleY: 1, duration: 220, ease: 'Quad.in' })
  sfx('slash')
  s.burst('petal', { x: s.hero.x + 26, y: s.hero.center.y + 40 }, 7, { tint: [0xff5a6e, 0xc4203c], speed: { min: 90, max: 260 }, gravityY: 300, rotate: { start: 0, end: 300 }, scale: { start: 0.55, end: 0.2 }, lifespan: 650 })
  foe.relax(300, 130)
  s.tweens.add({ targets: foe.act, x: 0, duration: 440, delay: 130, ease: 'Quad.out' })
  s.tweens.add({ targets: foe.act, y: -34, duration: 210, delay: 130, ease: 'Sine.out', yoyo: true })
}

export const rose: Look = {
  rig: 'rose', scale: 0.243, height: 150, width: 90, middle: 73,
  remains: { texture: 'petal', tint: [0xff5a6e, 0xc4203c, 0x6fae4a] },
  live: roseLives,
  attack: lunge,
}
