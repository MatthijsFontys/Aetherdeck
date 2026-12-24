import { sfx } from '../../sfx'
import type { BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { loop, type Look } from './look'

const DUST = [0xfff4d0, 0xe8d3a0, 0xffffff]
const MIDDLE = 64

function live(s: BattleScene, foe: Character) {
  loop(s, foe, 'body', { scaleY: 1.02, duration: 520 })
  foe.sway('armL', -0.05, 0.07, 640)
  foe.sway('armR', 0.06, -0.06, 640)
  foe.sway('scarf', -0.14, 0.11, 430)
  loop(s, foe, 'tail', { rotation: { from: 0.08, to: -0.2 }, duration: 240, hold: 160, repeatDelay: 1300 })
  loop(s, foe, 'head', { rotation: { from: 0.02, to: -0.04 }, duration: 210, delay: 600, hold: 900, repeatDelay: 1500 })
  // Sniffs, and its ears twitch.
  loop(s, foe, 'whiskers', { rotation: 0.06, duration: 70, repeatDelay: 380 })
  loop(s, foe, 'earL', { rotation: -0.15, duration: 80, repeatDelay: 1900 })
  loop(s, foe, 'earR', { rotation: 0.15, duration: 80, delay: 500, repeatDelay: 2500 })
  loop(s, foe, 'dustBack', { x: '-=12', alpha: 0.85, duration: 900 })
  loop(s, foe, 'dustFront', { x: '+=12', alpha: 0.85, duration: 900 })
}

/** Turns around its middle, not around its feet. */
const roll = (foe: Character, turn: number, x = 0) => foe.act.setRotation(turn).setPosition(x - MIDDLE * Math.sin(turn), MIDDLE * Math.cos(turn) - MIDDLE)

function cloud(s: BattleScene, x: number, y: number, count: number, more: object = {}) {
  s.burst('glow', { x, y }, count, { tint: DUST, speed: { min: 20, max: 110 }, gravityY: -40, scale: { start: 0.7, end: 1.3 }, alpha: { start: 0.75, end: 0 }, lifespan: 620, ...more })
}

/** Rolls in as a ball of dust, jumps to its feet and shakes everything off. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  const { act, limbs } = foe
  const from = 560
  roll(foe, 0, from)
  act.setScale(0.82)
  // Curled up, so nothing sticks out of the ball.
  limbs.tail.setRotation(-1.1)
  limbs.head.setRotation(-0.35)
  limbs.armL.setRotation(-0.9)
  await s.pause(delay)
  sfx('wind')
  s.time.addEvent({ delay: 30, repeat: 15, callback: () => cloud(s, act.x + foe.x, foe.y - 50, 7, { x: { min: -60, max: 60 }, y: { min: -45, max: 45 }, angle: { min: 172, max: 190 }, speed: { min: 300, max: 1100 }, alpha: { start: 0.9, end: 0 }, lifespan: 340 }) })
  await s.tween({ targets: { left: 1 }, left: 0, duration: 500, onUpdate: (_: unknown, { left }: { left: number }) => void roll(foe, left * Math.PI * 4, left * from) })

  roll(foe, 0)
  foe.relax(180, 0, 'Back.out')
  await s.tween({ targets: act, scaleX: 1, scaleY: 1, duration: 150, ease: 'Back.out' })
  sfx('puff')
  for (const angle of [{ min: 180, max: 235 }, { min: -55, max: 0 }]) cloud(s, foe.x, foe.y - 60, 10, { angle, x: { min: -50, max: 50 }, y: { min: -50, max: 50 }, speed: { min: 120, max: 330 }, lifespan: 520 })
  await s.tween({ targets: act, rotation: { from: -0.12, to: 0.12 }, duration: 40, yoyo: true, repeat: 2 })
  await s.tween({ targets: act, rotation: 0, duration: 60 })
}

/** Dashes in low and cuts with its dagger. The second blow is a cut from the other side. */
async function slash(s: BattleScene, foe: Character, blow: number) {
  const reach = s.hero.x + 118 - foe.x
  if (blow === 0) {
    foe.pose({ armL: 0.3, body: 0.06, scarf: -0.1 }, 200, 'Quad.out')
    await s.tween({ targets: foe.act, x: 22, scaleY: 0.92, duration: 220, ease: 'Quad.out' })
    sfx('wind')
    foe.pose({ scarf: 0.12, tail: 0.15 }, 120, 'Quad.out')
    await s.tween({ targets: foe.act, x: reach, scaleY: 1, rotation: -0.12, duration: 230, ease: 'Quad.in' })
  } else {
    foe.pose({ armL: 0.3 }, 110, 'Quad.out')
    await s.tween({ targets: foe.act, x: reach + 34, y: -30, rotation: 0.1, duration: 150, ease: 'Quad.out' })
    await s.tween({ targets: foe.act, x: reach - 8, y: 0, rotation: -0.16, duration: 110, ease: 'Quad.in' })
  }
  sfx('slash')
  foe.pose({ armL: -0.5 }, 80, 'Quad.out')
  s.burst('spark', { x: s.hero.x + 30, y: s.hero.center.y + 40 }, 6, { tint: 0xdffcff, speed: { min: 90, max: 260 }, scale: { start: 0.5, end: 0 }, lifespan: 350 })
  foe.relax(300, 160)
  s.tweens.add({ targets: foe.act, x: 0, y: 0, rotation: 0, scaleY: 1, duration: 420, delay: 150, ease: 'Sine.inOut' })
}

/** Rolls over the ground, twice. */
async function bathe(s: BattleScene, foe: Character) {
  await s.tween({ targets: foe.act, scaleY: 0.88, duration: 160, ease: 'Quad.out' })
  const clouds = s.time.addEvent({
    delay: 90, startAt: 90, loop: true,
    callback: () => cloud(s, foe.x, foe.y - 12, 4, { x: { min: -70, max: 70 } }),
  })
  sfx('puff')
  await s.tween({ targets: { turn: 0 }, turn: -Math.PI * 4, duration: 820, ease: 'Sine.inOut', onUpdate: (_: unknown, target: { turn: number }) => void roll(foe, target.turn) })
  roll(foe, 0)
  clouds.remove()
  await s.tween({ targets: foe.act, scaleY: 1, duration: 220, ease: 'Back.out' })
}

/** Dust settles on it, or a card blows it away. */
function dust(s: BattleScene, foe: Character, now: string, before?: string) {
  const layers = ['dustBack', 'dustFront']
  if (now === 'dusty') {
    for (const layer of layers) {
      foe.joints[layer].setVisible(true)
      foe.limbs[layer].setScale(1.15)
      foe.pose({ [layer]: { alpha: { from: 0, to: 1 }, scaleX: 1, scaleY: 1 } }, 420, 'Quad.out')
    }
    return
  }
  for (const layer of layers) foe.joints[layer].setVisible(!!before)
  if (!before) return
  sfx('wind')
  s.floatText(foe.center, 'Only dust!', '#ffe9b8', 30)
  s.burst('glow', foe.center, 16, { tint: DUST, angle: { min: -50, max: 40 }, speed: { min: 120, max: 360 }, scale: { start: 0.9, end: 0.2 }, alpha: { start: 0.8, end: 0 }, lifespan: 650 })
  for (const layer of layers) foe.pose({ [layer]: { alpha: 0, scaleX: 1.3, scaleY: 1.3, x: 60, onComplete: () => foe.limbs[layer].setX(0) && foe.joints[layer].setVisible(false) } }, 300, 'Quad.out')
}

export const chinchilla: Look = {
  rig: 'chinchilla', scale: 0.226, height: 143, width: 165, middle: MIDDLE,
  remains: { texture: 'glow', tint: [0xfff4d0, 0xaab7dc] },
  enter,
  live,
  attack: slash,
  special: bathe,
  state: { of: ({ dusty }) => (dusty ? 'dusty' : 'clean'), show: dust },
}
