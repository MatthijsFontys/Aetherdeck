import { sfx } from '../../sfx'
import type { BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { float, loop, type Look } from './look'

const GOLD = [0xffe27a, 0xfff6cf, 0xffffff]
const LEAF = [0x8bd444, 0x4fa83a, 0xd8f57c]
const RINGS = ['seg2', 'seg3', 'seg4', 'tail']

// ---------------------------------------------------------------- caterpillar

function crawl(s: BattleScene, foe: Character) {
  // A ripple runs from its tail to its head, and then it rests.
  RINGS.forEach((ring, i) => loop(s, foe, ring, { scaleY: 1.06, y: '-=8', duration: 170, delay: (RINGS.length - i) * 90, repeatDelay: 900 }))
  loop(s, foe, 'seg1', { rotation: -0.04, scaleY: 1.03, duration: 170, delay: 450, repeatDelay: 900 })
  loop(s, foe, 'head', { rotation: { from: 0.03, to: -0.05 }, duration: 260, delay: 700, hold: 700, repeatDelay: 1200 })
  foe.sway('feelerL', -0.09, 0.09, 330)
  foe.sway('feelerR', 0.08, -0.08, 410)
  // Nibbles, three bites at a time.
  loop(s, foe, 'jaw', { rotation: { from: 0, to: -0.13 }, duration: 75, repeatDelay: 110 })
}

/** Inches in over the grass, and then looks up: you are in the way of its lunch. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  const { act } = foe
  const inches = 3
  act.x = 490
  await s.pause(delay)
  for (let left = inches - 1; left >= 0; left--) {
    // Its tail catches up and its back goes high. Then its front shoots forward.
    foe.pose({ seg3: { x: -50, y: -170 }, seg4: { x: -115, y: -100 }, tail: { x: -160, y: 0 } }, 100, 'Quad.out')
    await s.tween({ targets: act, x: '-=40', duration: 100, ease: 'Quad.out' })
    foe.pose({ seg3: { x: 0, y: 0 }, seg4: { x: 0, y: 0 }, tail: { x: 0, y: 0 } }, 110, 'Quad.in')
    await s.tween({ targets: act, x: left * 163, duration: 110, ease: 'Quad.in' })
  }
  foe.pose({ seg1: { rotation: 0.26, x: 24, y: -30 }, head: 0.2, leaf: -0.25 }, 130, 'Back.out')
  await s.pause(240)
  sfx('shuffle')
  foe.relax(140)
  await s.pause(80)
}

/** Takes three big bites, and swallows. */
async function eat(s: BattleScene, foe: Character) {
  foe.pose({ leaf: 0.12, head: -0.06 }, 160, 'Quad.out')
  await s.pause(170)
  for (let bite = 0; bite < 3; bite++) {
    sfx('shuffle')
    s.burst('petal', { x: foe.x - 72, y: foe.y - 46 }, 4, { tint: LEAF, angle: { min: 150, max: 260 }, speed: { min: 60, max: 180 }, gravityY: 500, scale: { start: 0.5, end: 0.2 }, lifespan: 480 })
    await s.tween({ targets: foe.limbs.head, rotation: 0.07, duration: 80, ease: 'Quad.in' })
    await s.tween({ targets: foe.limbs.head, rotation: -0.06, duration: 90, ease: 'Quad.out' })
  }
  foe.pose({ leaf: 0, head: 0 }, 180)
  // The bite travels through its body.
  RINGS.forEach((ring, i) => foe.pose({ [ring]: { scaleX: 1.16, scaleY: 1.16, yoyo: true } }, 110, 'Quad.out', i * 80))
  await s.pause(480)
}

/** Glows, shrinks into a ball of light, and unfolds its wings. */
async function hatch(s: BattleScene, foe: Character, appear: () => Character[]) {
  sfx('relic')
  foe.joints.glow.setVisible(true)
  foe.limbs.glow.setAlpha(0)
  foe.pose({ glow: { alpha: 1 } }, 420)
  await s.tween({ targets: foe.act, y: -16, scaleX: 1.05, scaleY: 1.05, duration: 420, ease: 'Sine.inOut' })
  sfx('castArcane')
  await s.tween({ targets: foe.act, y: -70, scaleX: 0.25, scaleY: 0.3, duration: 260, ease: 'Quad.in' })
  const [butterfly] = appear()
  const { center } = butterfly
  sfx('puff')
  s.flashColor(0xfff3c0, 0.35)
  s.ring(center, 0xffe27a, 1.8)
  s.burst('spark', center, 22, { tint: GOLD, speed: { min: 90, max: 360 }, lifespan: 800 })
  butterfly.act.setPosition(0, 40).setScale(0.3)
  s.tweens.add({ targets: butterfly.act, y: 0, scaleX: 1, scaleY: 1, duration: 480, ease: 'Back.out' })
  await s.pause(120)
}

export const caterpillar: Look = {
  rig: 'caterpillar', scale: 0.225, height: 112, width: 161, middle: 50,
  remains: { texture: 'glow', tint: [0xb088f2, 0x5fd8d8, 0xffdc4a] },
  enter,
  live: crawl,
  special: eat,
  become: hatch,
}

// ---------------------------------------------------------------- butterfly

function flutter(s: BattleScene, foe: Character) {
  float(s, foe, 12, 520)
  // Two quick beats, and then it glides for a moment.
  for (const [wing, turn, delay] of [['wingFrontUpper', -0.14, 0], ['wingBackUpper', 0.14, 0], ['wingFrontLower', -0.08, 60], ['wingBackLower', 0.08, 60]] as const) {
    s.tweens.chain({
      targets: foe.joints[wing],
      loop: -1,
      tweens: [
        { scaleX: 0.42, rotation: turn, duration: 130, delay, ease: 'Sine.inOut', yoyo: true, repeat: 1 },
        { scaleX: 0.92, rotation: 0, duration: 260, ease: 'Sine.inOut', yoyo: true },
      ],
    })
  }
  foe.sway('body', -0.03, 0.03, 520)
  foe.sway('tail', -0.08, 0.06, 520, 100)
  foe.sway('legs', -0.06, 0.06, 390)
  foe.sway('feelerL', -0.07, 0.06, 480)
  foe.sway('feelerR', 0.07, -0.05, 560)
}

/** Dives at the mage and cuts with the golden tips of its wings. It stays close for the next cut. */
async function cut(s: BattleScene, foe: Character, blow: number) {
  const reach = s.hero.x + 150 - foe.x
  if (blow === 0) {
    foe.pose({ legs: 0.2, tail: -0.1 }, 220, 'Quad.out')
    await s.tween({ targets: foe.act, x: 26, y: -54, rotation: 0.1, duration: 260, ease: 'Quad.out' })
    sfx('wind')
  } else await s.tween({ targets: foe.act, x: reach + 62, y: blow % 2 ? 14 : -66, rotation: 0.1, duration: 130, ease: 'Quad.out' })
  foe.pose({ legs: -0.3, tail: 0.15 }, 120, 'Quad.in')
  await s.tween({ targets: foe.act, x: reach, y: blow % 2 ? -26 : -6, rotation: -0.2, duration: blow ? 100 : 250, ease: 'Quad.in' })
  sfx('slash')
  s.burst('spark', { x: s.hero.x + 32, y: s.hero.center.y - 10 }, 6, { tint: GOLD, speed: { min: 90, max: 260 }, scale: { start: 0.5, end: 0 }, lifespan: 350 })
  foe.relax(300, 180)
  s.tweens.add({ targets: foe.act, x: 0, y: 0, rotation: 0, duration: 520, delay: 160, ease: 'Sine.inOut' })
}

export const butterfly: Look = {
  rig: 'butterfly', scale: 0.23, height: 197, width: 207, middle: 111,
  remains: { texture: 'glow', tint: [0xb088f2, 0x5fd8d8, 0xffdc4a] },
  live: flutter,
  attack: cut,
}
