import { sfx } from '../../sfx'
import { GROUND, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { loop, type Look } from './look'

const GILLS = ['gillL1', 'gillL2', 'gillL3', 'gillR1', 'gillR2', 'gillR3']
const WATER = [0x5fd8ee, 0xa8f4ff, 0x3a9fe0]

function live(s: BattleScene, foe: Character) {
  for (const part of ['water', 'waterBack']) loop(s, foe, part, { scaleX: 1.035, scaleY: 0.93, duration: 640 })
  loop(s, foe, 'body', { scaleY: 1.022, duration: 760 })
  foe.sway('tail', -0.16, 0.1, 820)
  foe.sway('armL', -0.03, 0.05, 760)
  foe.sway('armR', -0.09, 0.08, 700, 200)
  loop(s, foe, 'orb', { y: '-=12', scale: 1.12, duration: 520 })
  loop(s, foe, 'head', { rotation: { from: 0.03, to: -0.06 }, duration: 320, delay: 700, hold: 900, repeatDelay: 1500 })
  // The gills flutter one after the other, and rest.
  GILLS.forEach((gill, i) => loop(s, foe, gill, { rotation: i < 3 ? -0.16 : 0.16, duration: 170, delay: (i % 3) * 90, repeatDelay: 1100 }))
}

function splashUp(s: BattleScene, x: number, count: number, angle: { min: number; max: number }) {
  s.burst('drop', { x, y: GROUND - 14 }, count, { tint: WATER, angle, speed: { min: 120, max: 380 }, gravityY: 900, scale: { start: 0.42, end: 0.12 }, lifespan: 560 })
}

/** Surfs in on a high wave, that breaks when it is there. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  const { act, limbs } = foe
  act.x = 500
  limbs.water.setScale(1.25, 2.5)
  limbs.waterBack.setScale(1.35, 2.5)
  limbs.body.setY(-115).setRotation(-0.13)
  limbs.tail.setRotation(0.25)
  await s.pause(delay)
  sfx('wind')
  s.time.addEvent({ delay: 50, repeat: 10, callback: () => splashUp(s, foe.x + act.x + 50, 3, { min: 262, max: 335 }) })
  await s.tween({ targets: act, x: 0, duration: 560, ease: 'Sine.out' })

  foe.pose({ water: { scaleX: 1.35, scaleY: 0.55 }, waterBack: { scaleX: 1.35, scaleY: 0.55 }, body: { y: 0, rotation: 0.05, scaleY: 0.9 }, tail: -0.15 }, 130, 'Quad.in')
  await s.pause(130)
  sfx('puff')
  splashUp(s, foe.x - 60, 9, { min: 195, max: 260 })
  splashUp(s, foe.x + 60, 9, { min: 280, max: 345 })
  foe.relax(280, 0, 'Back.out')
  await s.pause(220)
}

/** Lowers its staff, and a wave rolls to the mage. In a combo the second blow is a splash from its other hand. */
async function cast(s: BattleScene, foe: Character, blow: number) {
  if (blow === 0) {
    foe.pose({ armL: 0.28, head: 0.06, tail: 0.15 }, 230, 'Back.out')
    await s.tween({ targets: foe.act, x: 12, scaleY: 1.04, duration: 280, ease: 'Quad.out' })
    foe.pose({ armL: -0.3, head: -0.08 }, 110, 'Quad.in')
    await s.tween({ targets: foe.act, x: -16, scaleY: 0.96, duration: 120, ease: 'Quad.in' })
    sfx('wind')
    await wave(s, foe.x - 110)
  } else {
    foe.pose({ armR: 0.25 }, 90, 'Quad.out')
    await s.pause(100)
    foe.pose({ armR: -0.55, orb: { scaleX: 0, scaleY: 0 } }, 90, 'Quad.in')
    sfx('wind')
    await splash(s, foe.jointPosition('orb'))
  }
  s.burst('drop', { x: s.hero.x + 26, y: s.hero.center.y + 20 }, 9, { tint: WATER, angle: { min: 200, max: 340 }, speed: { min: 90, max: 300 }, gravityY: 800, scale: { start: 0.36, end: 0.1 }, lifespan: 600 })
  foe.relax(320, 80)
  s.tweens.add({ targets: foe.act, x: 0, scaleY: 1, duration: 320, delay: 80, ease: 'Sine.inOut' })
}

/** A copy of its own water that grows on its way over the grass, and breaks on the mage. */
async function wave(s: BattleScene, from: number) {
  const water = s.add.image(from, GROUND + 6, 'axolotl.water').setOrigin(0.5, 0.95).setScale(0.12).setDepth(50)
  const spray = s.time.addEvent({
    delay: 60, loop: true,
    callback: () => s.burst('drop', { x: water.x - 10, y: GROUND - 20 }, 2, { tint: WATER, angle: { min: 240, max: 330 }, speed: { min: 60, max: 180 }, gravityY: 700, scale: { start: 0.2, end: 0.06 }, lifespan: 380 }),
  })
  s.tweens.add({ targets: water, scaleX: 0.5, scaleY: 0.82, duration: 330, ease: 'Quad.out' })
  await s.tween({ targets: water, x: s.hero.x + 72, duration: 390, ease: 'Sine.in' })
  spray.remove()
  s.tweens.add({ targets: water, x: '-=40', scaleY: 1.25, alpha: 0, duration: 230, ease: 'Quad.out', onComplete: () => water.destroy() })
}

/** The drop that floats above its hand. */
async function splash(s: BattleScene, from: { x: number; y: number }) {
  const drop = s.add.image(from.x, from.y, 'drop').setTint(WATER[0]).setScale(0.5).setRotation(1.3).setDepth(50)
  s.tweens.add({ targets: drop, y: from.y - 60, duration: 120, ease: 'Quad.out', yoyo: true })
  await s.tween({ targets: drop, x: s.hero.x + 36, scale: 0.8, duration: 250, ease: 'Sine.in' })
  drop.destroy()
}

/** The gills light up, and drops of light rise from them. */
function regrow(_: BattleScene, foe: Character) {
  foe.joints.regrow.setVisible(true)
  foe.limbs.regrow.setAlpha(0).setY(14)
  foe.pose({ regrow: { alpha: { from: 0, to: 1 }, y: -14, yoyo: true, hold: 260, onComplete: () => foe.joints.regrow.setVisible(false) } }, 300)
  for (const gill of GILLS) foe.pose({ [gill]: { scaleX: 1.16, scaleY: 1.22, yoyo: true, hold: 200 } }, 240, 'Back.out')
}

export const axolotl: Look = {
  rig: 'axolotl', scale: 0.245, height: 150, width: 187, middle: 64,
  remains: { texture: 'drop', tint: [...WATER, 0xf0468e] },
  enter,
  live,
  attack: cast,
  healed: regrow,
}
