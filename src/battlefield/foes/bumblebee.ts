import { sfx } from '../../sfx'
import type { BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { float, loop, ownPace, rest, type Look } from './look'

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

/** The middle of the swarm, on the stage. */
const SWARM = { x: 880, y: 330 }

/** All bees whirl around each other, half of them the other way, and then everyone finds a place in the row at once. */
async function swarm(s: BattleScene, foe: Character, delay: number) {
  const bee = Math.round((foe.x - 625) / 170) // 0 to 3, from left to right
  const turn = bee % 2 ? 1 : -1
  const size = [1, 0.75, 0.55, 1.1][bee]
  const round = [0, 1, 2, 3, 4].map((i) => turn * (i * 1.35 + bee * 0.55))
  const path = {
    x: [540, ...round.map((angle) => SWARM.x - foe.x + Math.cos(angle) * 190 * size), 0],
    y: [-260 + bee * 40, ...round.map((angle) => SWARM.y - foe.y + Math.sin(angle) * 125 * size), 0],
  }
  foe.act.setPosition(1400 - foe.x, path.y[0])
  path.x[0] = foe.act.x
  await rest(s, delay / 2)

  if (bee % 2) sfx('wind')
  foe.pose({ abdomen: 0.2, legs: 0.35, scarf: 0.3 }, 120)
  const last = { x: foe.act.x, y: foe.act.y }
  /** It looks where it flies, so it turns around in every bend. */
  const steer = (_: Phaser.Tweens.Tween, act: Character['act'], moved: string) => {
    if (moved === 'x') return // y comes right after it
    const [dx, dy] = [act.x - last.x, act.y - last.y]
    const speed = Math.hypot(dx, dy)
    if (speed < 1) return
    act.scaleX = Math.max(-1, Math.min(1, (-2.5 * dx) / speed))
    act.rotation = (-0.5 * dy * act.scaleX) / speed
    Object.assign(last, { x: act.x, y: act.y })
  }
  const flight = 1150 - delay / 2
  s.tweens.add({ targets: foe.act, ...path, interpolation: 'catmull', duration: flight, onUpdate: steer })
  await rest(s, flight)

  // All four turn to the mage in the same blink.
  s.tweens.add({ targets: foe.act, scaleX: 1, rotation: 0, duration: 110, ease: 'Quad.out' })
  s.tweens.chain({ targets: foe.act, tweens: [{ y: 14, duration: 70, ease: 'Quad.out' }, { y: 0, duration: 190, ease: 'Back.out' }] })
  foe.relax(180)
  await rest(s, 200)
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
  enter: swarm,
  live,
  attack: sting,
  puff: rage,
  state: { of: ({ strength }) => (strength ? 'angry' : 'calm'), show: showAnger },
}
