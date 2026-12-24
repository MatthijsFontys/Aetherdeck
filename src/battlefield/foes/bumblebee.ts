import { sfx } from '../../sfx'
import type { BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { float, flyIn, loop, ownPace, type Look } from './look'

function live(s: BattleScene, foe: Character) {
  const pace = ownPace()
  float(s, foe, 11, 460 * pace)
  loop(s, foe, 'wingBack', { rotation: { from: -0.25, to: 0.2 }, scaleY: 0.85, duration: 65 })
  loop(s, foe, 'wingFront', { rotation: { from: -0.3, to: 0.25 }, scaleY: 0.85, duration: 65, delay: 20 })
  foe.sway('abdomen', -0.05, 0.09, 460 * pace, 120)
  foe.sway('legs', -0.14, 0.16, 460 * pace, 180)
  foe.sway('scarf', -0.1, 0.12, 390 * pace)
  loop(s, foe, 'head', { rotation: -0.09, duration: 200, delay: 800 * pace, hold: 500, repeatDelay: 1500 * pace })
  loop(s, foe, 'antennaL', { rotation: 0.2, duration: 110, repeatDelay: 1100 * pace })
  loop(s, foe, 'antennaR', { rotation: -0.2, duration: 110, delay: 300, repeatDelay: 1400 * pace })
  loop(s, foe, 'shimmer', { scale: 0.7, alpha: 0.4, duration: 600 })
  loop(s, foe, 'angryAura', { scale: 1.08, alpha: 0.65, duration: 330 })
}

/** Backs up, flies straight at the mage with its sting forward, and makes a loop on the way back. */
async function sting(s: BattleScene, foe: Character) {
  foe.pose({ abdomen: -0.15, head: 0.12 }, 140, 'Quad.out')
  await s.tween({ targets: foe.act, x: 26, y: -40, rotation: 0.12, duration: 190, ease: 'Quad.out' })
  sfx('wind')
  foe.pose({ abdomen: 0.3, legs: -0.3, stinger: 0.08 }, 130, 'Quad.in')
  await s.tween({ targets: foe.act, x: s.hero.x + 62 - foe.x, y: -56, rotation: -0.22, duration: 230, ease: 'Quad.in' })
  s.burst('spark', { x: s.hero.x + 34, y: foe.y - 108 }, 5, { tint: 0xffe27a, speed: { min: 80, max: 220 }, scale: { start: 0.45, end: 0 }, lifespan: 350 })
  foe.relax(250, 60)
  s.tweens.add({ targets: foe.act, x: 0, rotation: 0, duration: 480, ease: 'Sine.inOut' })
  s.tweens.chain({
    targets: foe.act,
    tweens: [
      { y: -118, duration: 200, ease: 'Sine.out' },
      { y: 0, duration: 280, ease: 'Sine.inOut' },
    ],
  })
}

/** Shakes with anger until it bursts out. */
async function rage(s: BattleScene, foe: Character) {
  sfx('puff')
  await s.tween({ targets: foe.act, x: { from: -4, to: 4 }, scaleX: 0.92, scaleY: 0.92, duration: 45, yoyo: true, repeat: 3 })
  s.floatText(foe.center, 'Angry!', '#ff8f5d', 28)
  s.ring(foe.center, 0xff9a4a, 0.8)
  s.tweens.add({ targets: foe.act, x: 0, scaleX: { from: 1.35, to: 1 }, scaleY: { from: 1.35, to: 1 }, duration: 380, ease: 'Back.out' })
}

function showAnger(_: BattleScene, foe: Character, now: string) {
  for (const part of ['angry', 'angryAura']) foe.joints[part].setVisible(now === 'angry')
}

export const bumblebee: Look = {
  rig: 'bumblebee', scale: 0.18, height: 126, width: 80, middle: 57,
  remains: { texture: 'glow', tint: [0xffc93c, 0x7a3a6a, 0xfff2c4] },
  enter: flyIn,
  live,
  attack: sting,
  puff: rage,
  state: { of: ({ strength }) => (strength ? 'angry' : 'calm'), show: showAnger },
}
