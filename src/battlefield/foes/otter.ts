import { potionOf, type Potion } from '../../combat/enemies'
import { sfx } from '../../sfx'
import { GROUND, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { RIGS } from '../textures'
import { catchPart, loop, type Look } from './look'

const SCALE = 0.247
const BOTTLES: Record<Potion, string> = { fire: 'potionFire', heal: 'potionHeal', sleep: 'potionSleep', cleanse: 'potionCleanse' }
const COLORS: Record<Potion, number[]> = { fire: [0xffd24a, 0xff7a2a, 0xe02c3a], heal: [0xc9ff8a, 0x4fdc6c], sleep: [0xe2b0ff, 0x9a63ee], cleanse: [0xffffff, 0xa4e2f0] }

const holds = (foe: Character) => foe.state as Potion

function live(s: BattleScene, foe: Character) {
  loop(s, foe, 'body', { scaleY: 1.018, duration: 620 })
  foe.sway('tail', -0.06, 0.08, 620)
  foe.sway('coatBack', -0.04, 0.05, 900)
  foe.sway('coatL', -0.03, 0.03, 760)
  foe.sway('coatR', 0.03, -0.03, 820)
  foe.sway('vials', -0.07, 0.07, 480)
  foe.sway('armL', -0.04, 0.05, 700)
  loop(s, foe, 'head', { rotation: { from: 0.04, to: -0.05 }, duration: 150, delay: 700, hold: 900, repeatDelay: 1100 })
  loop(s, foe, 'whiskers', { rotation: { from: -0.05, to: 0.06 }, duration: 70, repeat: -1, repeatDelay: 900 })
}

/** Slides in on its belly, hops up, and catches the bottle it threw ahead. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  const { act, idle, limbs } = foe
  const bottle = BOTTLES[holds(foe)]
  foe.joints[bottle].setVisible(false)
  act.setPosition(530, -42).setRotation(-1.45)
  idle.y = 70 // so it turns around its middle, and its shadow lies under its belly
  limbs.armL.setRotation(1.1)
  limbs.head.setRotation(0.5) // looks where it goes
  await s.pause(delay)
  sfx('wind')
  const caught = catchPart(s, foe, bottle, { x: foe.x + 440, y: foe.y - 120 }, 150, 760)
  s.time.addEvent({
    delay: 45, repeat: 9,
    callback: () => s.burst('petal', { x: foe.x + act.x + 30, y: GROUND - 6 }, 3, { tint: [0x8ccf5a, 0xb5dd55], angle: { min: 250, max: 335 }, speed: { min: 80, max: 260 }, gravityY: 700, scale: { start: 0.5, end: 0.2 }, lifespan: 480 }),
  })
  await s.tween({ targets: act, x: 0, duration: 480, ease: 'Sine.out' })

  foe.relax(220, 0, 'Quad.out')
  s.tweens.add({ targets: act, rotation: 0, duration: 240, ease: 'Quad.out' })
  s.tweens.add({ targets: idle, y: 0, duration: 240, ease: 'Quad.out' })
  await s.tween({ targets: act, y: -62, duration: 130, ease: 'Quad.out' })
  await s.tween({ targets: act, y: 0, duration: 120, ease: 'Quad.in' })
  await caught
  sfx('pop')
  foe.pose({ armL: -0.18, forearmL: -0.12, body: { scaleY: 0.95 } }, 70, 'Quad.out')
  await s.pause(70)
  foe.relax(240, 0, 'Back.out')
  await s.pause(140)
}

/** Throws the bottle it holds. It breaks on the mage, and what is in it comes out. */
async function hurl(s: BattleScene, foe: Character) {
  const potion = holds(foe)
  const bottle = BOTTLES[potion]
  foe.pose({ armL: 0.75, forearmL: 0.35, [bottle]: -0.6, body: 0.05, head: 0.05 }, 230, 'Quad.out')
  await s.tween({ targets: foe.act, x: 16, duration: 280, ease: 'Quad.out' })
  sfx('wind')
  foe.pose({ armL: -0.1, forearmL: -0.9, [bottle]: 0.6, body: -0.07, head: -0.04 }, 110, 'Quad.in')
  s.tweens.add({ targets: foe.act, x: -20, duration: 110, ease: 'Quad.in' })
  await s.pause(90)

  foe.joints[bottle].setVisible(false)
  const from = foe.jointPosition(bottle)
  const flying = s.add.image(from.x, from.y - 26, `otter.${bottle}`).setScale(SCALE / RIGS.otter.textureScale).setDepth(50)
  const { x, y } = s.hero.center
  s.tweens.add({ targets: flying, rotation: -8, duration: 460 })
  s.tweens.add({ targets: flying, y: from.y - 120, duration: 200, ease: 'Quad.out' })
  s.tweens.add({ targets: flying, y: y - 10, duration: 260, delay: 200, ease: 'Quad.in' })
  foe.relax(320, 120)
  s.tweens.add({ targets: foe.act, x: 0, duration: 320, delay: 120, ease: 'Sine.inOut' })
  await s.tween({ targets: flying, x: x + 16, duration: 460 })
  flying.destroy()
  sfx('shatter')
  s.burst('gem', { x, y }, 7, { tint: 0xdffbff, speed: { min: 90, max: 260 }, gravityY: 900, scale: { start: 0.2, end: 0.06 }, lifespan: 500 })
  SPLASH[potion]?.(s)
}

/** What each bottle does to the mage. */
const SPLASH: Partial<Record<Potion, (s: BattleScene) => void>> = {
  fire(s) {
    sfx('hitFire')
    s.ring(s.hero.center, 0xff9a4a, 1.4)
    s.burst('flame', s.hero.center, 12, { speed: { min: 60, max: 260 }, scale: { start: 0.6, end: 0.1 }, lifespan: 550 })
  },
  sleep(s) {
    sfx('dark')
    const { x, y } = s.hero.center
    s.burst('glow', { x, y }, 10, { tint: COLORS.sleep, speed: { min: 20, max: 110 }, scale: { start: 0.5, end: 1.1 }, alpha: { start: 0.6, end: 0 }, lifespan: 900 })
    s.floatText({ x, y: y - 40 }, 'Sleepy...', '#d9b8ff', 36)
  },
  cleanse(s) {
    const { x, y } = s.hero.center
    s.ring({ x, y }, 0xd8fdff, 1.6)
    s.burst('bubble', { x, y }, 14, { speed: { min: 60, max: 240 }, gravityY: -140, scale: { start: 0.45, end: 0.1 }, lifespan: 900 })
    s.floatText({ x: x - 10, y: y - 78 }, 'Washed away!', '#c4f4ff', 30)
  },
}

/** Drinks the green one itself. */
async function drink(s: BattleScene, foe: Character) {
  const bottle = BOTTLES[holds(foe)]
  foe.pose({ armL: 0.05, forearmL: 0.12, [bottle]: 0.45, head: 0.08 }, 240, 'Quad.out')
  await s.pause(250)
  for (const tilt of [0.8, 1.1]) {
    sfx('pop')
    foe.pose({ [bottle]: tilt, head: 0.12 }, 120, 'Quad.out')
    await s.pause(170)
  }
  foe.joints[bottle].setVisible(false)
  s.ring(foe.center, COLORS.heal[1], 1.2)
  foe.relax(300, 60)
}

/** Takes the next bottle, so you always see what is coming. */
function take(s: BattleScene, foe: Character, now: string, before?: string) {
  for (const [potion, bottle] of Object.entries(BOTTLES)) foe.joints[bottle].setVisible(potion === now)
  if (!before) return
  const bottle = BOTTLES[now as Potion]
  foe.limbs[bottle].setScale(0)
  foe.pose({ [bottle]: { scaleX: 1, scaleY: 1, rotation: 0, onStart: () => sfx('pop') } }, 280, 'Back.out', 200)
  s.burst('spark', foe.jointPosition(bottle), 6, { tint: COLORS[now as Potion], delay: 200, speed: { min: 40, max: 150 }, scale: { start: 0.45, end: 0 }, lifespan: 450 })
}

export const otter: Look = {
  rig: 'otter', scale: SCALE, height: 165, width: 152, middle: 80,
  remains: { texture: 'glow', tint: [0xb26a3e, 0x35a6ad, 0xffdf92] },
  enter,
  live,
  attack: hurl,
  special: hurl,
  tend: drink,
  state: { of: (enemy) => potionOf(enemy)!, show: take },
}
