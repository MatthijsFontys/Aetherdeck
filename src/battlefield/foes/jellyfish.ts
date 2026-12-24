import { sfx } from '../../sfx'
import type { BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { BUBBLES, float, jump, loop, rest, type Look } from './look'

function jelly(s: BattleScene, foe: Character) {
  float(s, foe, 12, 1700)
  // The bell squeezes as it floats up, like a real jellyfish.
  loop(s, foe, 'bell', { scaleX: 0.965, scaleY: 1.04, duration: 850 })
  loop(s, foe, 'skirt', { scaleX: 1.03, scaleY: 0.95, duration: 850 })
  loop(s, foe, 'aura', { scale: 1.04, alpha: 0.75, duration: 1700 })
  for (let i = 0; i < 9; i++) {
    foe.sway(`tentacle${i}`, -0.1, 0.1, 1400 + i * 110, i * 160)
    loop(s, foe, `tentacle${i}`, { scaleY: 1.08, duration: 1700, delay: 220 })
  }
  foe.sway('antennaL', -0.09, 0.07, 1600)
  foe.sway('antennaR', -0.07, 0.09, 1800, 200)
  // The wind around it drifts at its own pace.
  loop(s, foe, 'swirlL', { x: '-=30', alpha: 0.45, duration: 2600 })
  loop(s, foe, 'swirlR', { x: '+=34', alpha: 0.45, duration: 3000, delay: 500 })
  loop(s, foe, 'wispL', { x: '-=22', y: '-=10', duration: 2900 })
  loop(s, foe, 'wispR', { x: '+=26', y: '-=12', duration: 3300, delay: 300 })
  loop(s, foe, 'sparkL', { scale: 0.6, alpha: 0.5, duration: 1300 })
  loop(s, foe, 'sparkR', { scale: 0.7, alpha: 0.6, duration: 1600, delay: 700 })
}

function queen(s: BattleScene, foe: Character) {
  float(s, foe, 9, 2300)
  loop(s, foe, 'bell', { scaleX: 0.975, scaleY: 1.03, duration: 1150 })
  for (const part of ['skirt', 'train']) loop(s, foe, part, { scaleX: 1.025, scaleY: 0.96, duration: 1150 })
  loop(s, foe, 'aura', { scale: 1.05, alpha: 0.7, duration: 2300 })
  for (let i = 0; i < 9; i++) foe.sway(`tentacle${i}`, -0.08, 0.08, 1900 + i * 130, i * 170)
  foe.sway('armL', -0.09, 0.11, 2500)
  foe.sway('armR', -0.11, 0.09, 2700, 300)
  foe.sway('antennaL', -0.06, 0.05, 2000)
  foe.sway('antennaR', -0.05, 0.06, 2200, 250)
  loop(s, foe, 'sparkL', { scale: 0.6, alpha: 0.5, duration: 1500 })
  loop(s, foe, 'sparkR', { scale: 0.7, alpha: 0.6, duration: 1900, delay: 700 })
}

/** A small cloud drifts in and squeezes itself together, until the jelly bounces out of it and opens like an umbrella. */
async function burstOutOfCloud(s: BattleScene, foe: Character, delay: number) {
  const { act, shadow, center } = foe
  const cloud = s.add.image(foe.x + 560, center.y, 'scenery.cloud2').setDisplaySize(250, 124).setTint(0xf0e8ff).setDepth(49)
  s.events.once('sleep', () => cloud.destroy())
  const { scaleX, scaleY } = cloud
  act.setScale(0)
  shadow.setAlpha(0)
  await rest(s, delay)

  s.tweens.add({ targets: shadow, alpha: 1, duration: 420 })
  s.tweens.add({ targets: cloud, x: foe.x, duration: 430, ease: 'Back.out', easeParams: [1.1] })
  await rest(s, 450)
  s.tweens.add({ targets: cloud, scaleX: scaleX * 0.78, scaleY: scaleY * 0.86, duration: 130, ease: 'Quad.out' })
  await rest(s, 140)

  sfx('pop')
  s.burst('glow', center, 20, { tint: [0xffffff, 0xf0e8ff], x: { min: -60, max: 60 }, speed: { min: 60, max: 420 }, scale: { start: 1.9, end: 0.3 }, alpha: { start: 1, end: 0 }, lifespan: 420 })
  cloud.destroy()
  act.setPosition(0, 20).setScale(0.45, 0.6)
  s.tweens.chain({
    targets: act,
    tweens: [
      { y: -85, scaleX: 0.84, scaleY: 1.16, duration: 170, ease: 'Quad.out' },
      { y: 10, scaleX: 1.15, scaleY: 0.87, duration: 220, ease: 'Sine.in' },
      { y: 0, scaleX: 1, scaleY: 1, duration: 280, ease: 'Back.out' },
    ],
  })
  await rest(s, 390)
  // That shakes the last rain off.
  for (const [side, angle] of [[-1, { min: 190, max: 235 }], [1, { min: 305, max: 350 }]] as const) {
    s.burst('drop', { x: foe.x + side * 62, y: center.y }, 6, { tint: 0x9fd8ff, angle, speed: { min: 130, max: 300 }, gravityY: 750, scale: { start: 0.36, end: 0.16 }, lifespan: 560 })
  }
  await rest(s, 160)
}

/** Where the Queen stands. Her helpers come out of her. */
const QUEEN_X = 890

/** Floats over from the Queen in a bubble, which pops. */
async function popOutOfBubble(s: BattleScene, foe: Character, delay: number) {
  const { act, middle } = foe
  act.setPosition(QUEEN_X - foe.x, -190).setScale(0)
  await rest(s, delay)

  const bubble = s.add.image(QUEEN_X, foe.y - 190, 'bubble').setScale(0.3).setDepth(49)
  s.events.once('sleep', () => bubble.destroy())
  // The jelly grows from its feet, so it has to hang a little higher to stay in the middle of the bubble.
  const flight = { duration: 270, ease: 'Sine.inOut' }
  s.tweens.add({ targets: bubble, x: foe.x, y: foe.y - middle, scale: 2, ...flight })
  s.tweens.add({ targets: act, x: 0, y: -middle * 0.4, scale: 0.6, ...flight })
  await rest(s, 300)

  bubble.destroy()
  s.ring(foe.center, 0xe3d6ff, 1.1, 260)
  s.burst('bubble', foe.center, 9, { speed: { min: 90, max: 260 }, scale: { start: 0.4, end: 0.08 }, lifespan: 420 })
  s.tweens.add({ targets: act, y: 0, scale: 1, duration: 260, ease: 'Back.out' })
  await rest(s, 160)
}

export const jellyfish: Look = { rig: 'jellyfish', scale: 0.238, height: 236, width: 150, middle: 144, remains: BUBBLES, enter: burstOutOfCloud, live: jelly, attack: jump(24) }
export const smallJelly: Look = { rig: 'jellyfish', scale: 0.13, height: 129, width: 90, middle: 79, remains: BUBBLES, enter: popOutOfBubble, live: jelly, attack: jump(24) }
export const queenJelly: Look = { rig: 'queen', scale: 0.223, height: 314, width: 236, middle: 165, remains: BUBBLES, live: queen, attack: jump(30, 'wind') }
