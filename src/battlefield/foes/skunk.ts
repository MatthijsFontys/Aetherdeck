import type { Enemy } from '../../combat/combat'
import { sfx } from '../../sfx'
import type { BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { RIGS } from '../textures'
import { jump, loop, type Look } from './look'

const SCALE = 0.237
const SCENT = [0xd8f25a, 0xf2ffa0, 0xb98af0]
const CLOUDS = ['scent1', 'scent2', 'scent3']

function live(s: BattleScene, foe: Character) {
  loop(s, foe, 'body', { scaleY: 1.018, duration: 640 })
  foe.sway('tail', -0.045, 0.045, 900)
  foe.sway('tailTip', -0.08, 0.07, 700, 150)
  foe.sway('armL', -0.06, 0.06, 760)
  foe.sway('bottle', 0.06, -0.06, 760)
  foe.sway('cravat', -0.04, 0.04, 560)
  loop(s, foe, 'head', { rotation: { from: 0.03, to: -0.04 }, duration: 240, delay: 700, hold: 1000, repeatDelay: 1300 })
  loop(s, foe, 'hair', { rotation: { from: -0.03, to: 0.06 }, duration: 240, delay: 780, hold: 1000, repeatDelay: 1300 })
  loop(s, foe, 'earL', { rotation: -0.09, duration: 70, repeatDelay: 1700 })
  loop(s, foe, 'earR', { rotation: 0.09, duration: 70, delay: 500, repeatDelay: 2300 })
  CLOUDS.forEach((cloud, i) => loop(s, foe, cloud, { y: '-=20', alpha: { from: 1, to: 0.65 }, duration: 800 + i * 130 }))
}

/** Strolls in, turns its back to you, and flicks its tail. That is all it needs to say. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  const { act, limbs } = foe
  const [steps, stride] = [3, 170]
  act.x = 490
  limbs.scent1.setScale(0)
  await s.pause(delay)
  s.tweens.add({ targets: act, y: -11, duration: stride / 2, ease: 'Sine.out', yoyo: true, repeat: steps - 1 })
  const swing = (from: number, to: number) => ({ rotation: { from, to }, yoyo: true, repeat: 1 })
  foe.pose({ body: swing(-0.05, 0.05), tail: swing(0.1, -0.06), legs: swing(-0.12, 0.12) }, stride)
  await s.tween({ targets: act, x: 0, duration: steps * stride, ease: 'Sine.out' })

  foe.pose({ body: 0, legs: 0, tail: -0.25, tailTip: -0.1 }, 90, 'Quad.out')
  await s.tween({ targets: act, scaleX: -1, duration: 90, ease: 'Sine.inOut' })
  foe.pose({ tail: 0.38, tailTip: 0.12 }, 90, 'Quad.in')
  await s.pause(90)
  sfx('puff')
  s.burst('glow', { x: foe.x - 65, y: foe.y - 85 }, 18, { tint: SCENT.slice(0, 2), y: { min: -55, max: 45 }, angle: { min: 150, max: 220 }, speed: { min: 60, max: 330 }, gravityY: -60, scale: { start: 0.5, end: 1.3 }, alpha: { start: 0.8, end: 0 }, lifespan: 650 })
  await s.pause(130)
  await s.tween({ targets: act, scaleX: 1, duration: 90, ease: 'Sine.inOut' })
  foe.relax(240, 0, 'Back.out')
  await s.pause(100)
}

/** A curl of scent that floats from the bottle to the mage. */
async function waft(s: BattleScene, foe: Character, up: number) {
  const { x, y } = foe.jointPosition('bottle')
  const full = SCALE / RIGS.skunk.textureScale
  const curl = s.add.image(x - 60 * SCALE, y - 94 * SCALE, 'skunk.scent1').setScale(full * 0.3).setDepth(50)
  s.tweens.add({ targets: curl, scale: full * 1.3, duration: 420, ease: 'Quad.out' })
  s.tweens.add({ targets: curl, y: s.hero.center.y + up, duration: 620, ease: 'Sine.inOut' })
  await s.tween({ targets: curl, x: s.hero.center.x + 20, duration: 620, ease: 'Sine.in' })
  await s.tween({ targets: curl, alpha: 0, scale: full * 1.7, duration: 200 })
  curl.destroy()
}

/** Pumps its bottle, and the scent drifts over to the mage. */
async function spray(s: BattleScene, foe: Character) {
  foe.pose({ armL: 0.3, bottle: -0.3, head: -0.06, hair: 0.06 }, 220, 'Back.out')
  await s.pause(240)
  for (const up of [-50, 30, -10]) {
    sfx('wind')
    foe.pose({ bottle: { rotation: -0.12, yoyo: true } }, 80, 'Quad.out')
    void waft(s, foe, up)
    await s.pause(170)
  }
  foe.relax(320, 60)
  await s.pause(450)
  s.burst('glow', s.hero.center, 10, { tint: SCENT, speed: { min: 20, max: 120 }, gravityY: -60, scale: { start: 0.6, end: 1.2 }, alpha: { start: 0.6, end: 0 }, lifespan: 1000 })
  s.floatText({ x: s.hero.center.x, y: s.hero.center.y - 40 }, 'Stinky!', '#d8f25a', 34)
}

/** Knocks the mage on the head with its bottle. */
function bonk(s: BattleScene, foe: Character) {
  foe.pose({ armL: 0.35, bottle: 0.2 }, 230, 'Quad.out')
  foe.pose({ tail: 0.05 }, 230, 'Quad.out')
  s.time.delayedCall(340, () => foe.pose({ armL: -0.3, bottle: -0.5 }, 90, 'Quad.in'))
  s.time.delayedCall(560, () => foe.relax(260))
  return jump(60)(s, foe)
}

/** One cloud more after every spray. */
const cloudsOf = ({ def, step }: Enemy) => {
  const sprays = Array.from({ length: step }, (_, i) => def.pattern[i % def.pattern.length]).filter(({ kind }) => kind === 'stink')
  return `${Math.min(CLOUDS.length, 1 + sprays.length)}`
}

function smell(_: BattleScene, foe: Character, now: string, before = now) {
  CLOUDS.forEach((cloud, i) => {
    foe.joints[cloud].setVisible(i < Number(now))
    if (i < Number(before) || i >= Number(now)) return
    foe.limbs[cloud].setAlpha(0)
    foe.pose({ [cloud]: { alpha: 1 } }, 600)
  })
}

export const skunk: Look = {
  rig: 'skunk', scale: SCALE, height: 160, width: 158, middle: 68,
  remains: { texture: 'glow', tint: [0x7a4a86, 0xfff0d8, 0xd8f25a] },
  enter,
  live,
  attack: bonk,
  special: spray,
  state: { of: cloudsOf, show: smell },
}
