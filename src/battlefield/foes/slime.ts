import { sfx } from '../../sfx'
import { GROUND, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { loop, ownPace, type Look } from './look'

const JELLY = [0x9be86a, 0xdcffb0, 0x4fbf6a]

function live(s: BattleScene, foe: Character) {
  const pace = ownPace()
  // Wobbles twice, and rests. The glow behind it is a separate part, so it wobbles along.
  for (const part of ['body', 'aura']) loop(s, foe, part, { scaleX: 1.035, scaleY: 0.95, duration: 260 * pace, repeatDelay: 420 * pace })
  loop(s, foe, 'puddle', { scaleX: 1.03, duration: 260 * pace, repeatDelay: 420 * pace })
  loop(s, foe, 'core', { x: '+=8', y: '-=7', scale: 1.08, duration: 900 * pace })
  loop(s, foe, 'coreSmall', { x: '-=6', y: '+=7', scale: 1.08, duration: 730 * pace })
  loop(s, foe, 'inside', { y: '-=5', rotation: 0.02, duration: 1100 * pace })
  foe.sway('top', -0.09, 0.09, 640 * pace)
}

/** A puddle slides in over the grass, and gathers itself into a slime. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  foe.act.setPosition(560, 0).setScale(1.45, 0.2)
  await s.pause(delay)
  const trail = s.time.addEvent({
    delay: 45, loop: true,
    callback: () => s.burst('drop', { x: foe.center.x + 90, y: GROUND - 8 }, 2, { tint: JELLY, angle: { min: 240, max: 320 }, speed: { min: 60, max: 190 }, gravityY: 700, scale: { start: 0.26, end: 0.08 }, lifespan: 420 }),
  })
  await s.tween({ targets: foe.act, x: 0, duration: 420, ease: 'Sine.out' })
  trail.remove()
  sfx('boing')
  await s.tween({ targets: foe.act, y: -30, scaleX: 0.74, scaleY: 1.32, duration: 150, ease: 'Quad.out' })
  s.tweens.add({ targets: foe.act, y: 0, duration: 80, ease: 'Quad.in' })
  await s.tween({ targets: foe.act, scaleX: 1.2, scaleY: 0.76, duration: 110, ease: 'Quad.in' })
  for (const [side, angle] of [[-85, { min: 190, max: 235 }], [85, { min: 305, max: 350 }]] as const) {
    s.burst('drop', { x: foe.x + side, y: GROUND - 10 }, 6, { tint: JELLY, angle, speed: { min: 90, max: 270 }, gravityY: 700, scale: { start: 0.32, end: 0.08 }, lifespan: 480 })
  }
  s.tweens.add({ targets: foe.act, scaleX: 1, scaleY: 1, duration: 420, ease: 'Elastic.out' })
  await s.pause(300)
}

/** Slides flat over the grass, and shoots up right in front of the mage. */
async function splat(s: BattleScene, foe: Character) {
  await s.tween({ targets: foe.act, x: 18, scaleX: 0.9, scaleY: 1.12, duration: 210, ease: 'Quad.out' })
  sfx('boing')
  s.tweens.add({ targets: foe.act, scaleX: 1.28, scaleY: 0.62, duration: 150, ease: 'Quad.out' })
  await s.tween({ targets: foe.act, x: s.hero.x + 150 - foe.x, duration: 290, ease: 'Quad.in' })
  await s.tween({ targets: foe.act, x: '-=34', y: -26, scaleX: 0.82, scaleY: 1.3, rotation: -0.16, duration: 90, ease: 'Quad.out' })
  s.burst('drop', { x: s.hero.x + 40, y: s.hero.center.y + 30 }, 8, { tint: JELLY, speed: { min: 90, max: 280 }, gravityY: 700, scale: { start: 0.36, end: 0.1 }, lifespan: 600 })
  s.tweens.add({ targets: foe.act, x: 0, duration: 460, ease: 'Sine.inOut' })
  s.tweens.add({ targets: foe.act, y: 0, rotation: 0, scaleX: 1, scaleY: 1, duration: 420, ease: 'Bounce.out' })
}

/** Pulls itself wide until it tears, and the two halves hop to their own place. */
async function split(s: BattleScene, foe: Character, appear: () => Character[]) {
  await s.pause(260) // first you see the blow that did it
  s.tweens.killTweensOf(foe.act)
  foe.act.setPosition(0, 0).setRotation(0)
  sfx('puff')
  await s.tween({ targets: foe.act, scaleX: { from: 0.94, to: 1.08 }, scaleY: { from: 1.06, to: 0.94 }, duration: 75, yoyo: true, repeat: 2 })
  await s.tween({ targets: foe.act, scaleX: 1.4, scaleY: 0.68, duration: 170, ease: 'Quad.in' })
  sfx('pop')
  s.burst('drop', foe.center, 16, { tint: JELLY, speed: { min: 100, max: 340 }, gravityY: 700, scale: { start: 0.42, end: 0.1 }, lifespan: 700 })
  for (const half of appear()) {
    half.act.setPosition(foe.x - half.x, 0).setScale(1.25, 0.8)
    s.tweens.add({ targets: half.act, y: -95, duration: 190, ease: 'Quad.out', yoyo: true })
    s.tweens.add({ targets: half.act, x: 0, scaleX: 1, scaleY: 1, duration: 380, ease: 'Sine.out' })
  }
  await s.pause(200)
  sfx('boing')
}

export const slime: Look = {
  rig: 'slime', scale: 0.28, height: 150, width: 174, middle: 61,
  remains: { texture: 'drop', tint: JELLY },
  enter,
  live,
  attack: splat,
  become: split,
}

export const smallSlime: Look = { ...slime, scale: 0.168, height: 90, width: 104, middle: 37 }
