import { sfx } from '../../sfx'
import type { BattleScene } from '../BattleScene'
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
  const halves = appear().map((half) => {
    half.act.setPosition(foe.x - half.x, 0).setScale(1.25, 0.8)
    s.tweens.add({ targets: half.act, y: -95, duration: 190, ease: 'Quad.out', yoyo: true })
    return s.tween({ targets: half.act, x: 0, scaleX: 1, scaleY: 1, duration: 380, ease: 'Sine.out' })
  })
  await Promise.all(halves)
  sfx('boing')
}

export const slime: Look = {
  rig: 'slime', scale: 0.28, height: 150, width: 174, middle: 61,
  remains: { texture: 'drop', tint: JELLY },
  live,
  attack: splat,
  become: split,
}

export const smallSlime: Look = { ...slime, scale: 0.168, height: 90, width: 104, middle: 37 }
