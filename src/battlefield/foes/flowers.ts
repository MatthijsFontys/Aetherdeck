import { sfx } from '../../sfx'
import { GROUND, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { missile } from '../spells'
import { loop, ownPace, type Look } from './look'

const DEW = [0xc8ff8a, 0xfff3a0, 0xffffff]

/** Rose stands on the left and Daisy on the right, this far from the spot where they dance. */
const APART = 102
/** Close enough to hold hands. */
const CLOSE = 35
/** Rose enters first in line, and Daisy this many ms later. They dance at the same time. */
const TOGETHER = 150
const PETALS = { angle: { min: 200, max: 340 }, speed: { min: 60, max: 240 }, gravityY: 260, rotate: { start: 0, end: 300 }, scale: { start: 0.5, end: 0.2 }, lifespan: 800 }

/**
 * They are married, so they come in with a waltz: around each other and into the meadow, and then a dip.
 * `side` is -1 for Rose, who leads, and 1 for Daisy. Both do their own half, at the same time.
 */
async function waltz(s: BattleScene, foe: Character, side: 1 | -1, delay: number, tint: number[]) {
  const { act, root } = foe
  const start = 500
  act.x = start - side * APART
  await s.pause(delay)
  let step = 0
  await s.tween({
    targets: act, y: 0, duration: 900,
    onUpdate: ({ progress }: { progress: number }) => {
      const way = 1 - (1 - progress) ** 1.6
      const turn = (1 - way) * Math.PI * 3
      const place = side * Math.cos(turn) // -1 is left of the other, 1 is right
      const facing = place < 0 ? -1 : 1 // they only have eyes for each other
      act.x = start * (1 - way) - side * APART + place * CLOSE
      act.y = -Math.abs(Math.sin(turn * 1.5)) * 13 + side * Math.sin(turn) * 7
      act.setScale(facing * Math.max(0.55, Math.min(1, Math.abs(place) * 1.5)), 1).setRotation(Math.sin(turn * 1.5) * 0.07)
      root.setDepth(side * Math.sin(turn) > 0 ? 1 : 0)
      if (progress * 8 > step) {
        step++
        s.burst('petal', { x: foe.center.x, y: GROUND - 24 }, 3, { ...PETALS, tint })
      }
    },
  })
  root.setDepth(0)
}

// ---------------------------------------------------------------- Daisy

/** Leans back in the dip, and spins out to her own place. */
async function daisyDances(s: BattleScene, foe: Character, delay: number) {
  const { act, limbs } = foe
  limbs.glow.setScale(0)
  await waltz(s, foe, 1, delay - TOGETHER, [0xffffff, 0xfff0b0])
  sfx('relic')
  foe.pose({ head: 0.22, body: 0.1, skirt: -0.12 }, 170, 'Quad.out')
  await s.tween({ targets: act, rotation: 0.5, y: 6, duration: 190, ease: 'Back.out', hold: 190 })

  foe.pose({ head: 0, body: 0, skirt: { scaleX: 1.25 }, skirtBack: { scaleX: 1.25 } }, 120)
  s.tweens.add({ targets: act, rotation: 0, y: 0, duration: 160, ease: 'Quad.out' })
  s.tweens.add({ targets: act, scaleX: -1, duration: 85, ease: 'Sine.inOut', yoyo: true, repeat: 1 })
  s.burst('petal', foe.center, 12, { ...PETALS, tint: [0xffffff, 0xfff0b0] })
  await s.tween({ targets: act, x: 0, duration: 340, ease: 'Quad.out' })
  foe.relax(280, 0, 'Back.out') // and there is her light
  await s.pause(120)
}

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
  enter: daisyDances,
  live: daisyLives,
  attack: toss,
  tend,
}

// ---------------------------------------------------------------- Rose

/** Leads the dance, lets Daisy go with a spin, and draws her thorn with a flick. */
async function roseDances(s: BattleScene, foe: Character, delay: number) {
  const { act, limbs } = foe
  limbs.rapier.setScale(0)
  await waltz(s, foe, -1, delay, [0xff5a6e, 0xc4203c])
  foe.pose({ body: -0.1, head: -0.1, armL: 0.2 }, 170, 'Quad.out') // she is turned around, so this is towards Daisy
  await s.tween({ targets: act, rotation: 0.2, x: '+=14', duration: 190, ease: 'Back.out', hold: 190 })

  foe.pose({ body: 0, head: 0, armL: 0.5, rapier: 1.35 }, 150, 'Quad.out')
  s.tweens.add({ targets: act, rotation: 0, scaleX: { from: 0.5, to: 1 }, duration: 130, ease: 'Quad.out' })
  await s.tween({ targets: act, x: 0, duration: 260, ease: 'Quad.out' })
  sfx('slash')
  limbs.rapier.setScale(1) // it comes out from behind her head
  foe.pose({ armL: -0.12, rapier: -0.25 }, 90, 'Quad.in')
  s.burst('petal', foe.jointPosition('rapier'), 8, { ...PETALS, tint: [0xff5a6e, 0xc4203c], angle: { min: 150, max: 230 } })
  await s.pause(100)
  foe.relax(240, 40, 'Back.out')
  await s.pause(140)
}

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
  enter: roseDances,
  live: roseLives,
  attack: lunge,
}
