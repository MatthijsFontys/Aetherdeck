import { sfx } from '../../sfx'
import { GROUND, type BattleScene, type Point } from '../BattleScene'
import type { Character } from '../Character'
import { catchPart, loop, type Look } from './look'

/** From the bottom of its tail to the top. */
const ACORNS = ['acorn1', 'acorn2', 'acorn3', 'acorn4']
const SCALE = 0.24
const FUR = [0xe0703a, 0xffe2b8, 0x8a4a2a]

function live(s: BattleScene, foe: Character) {
  loop(s, foe, 'body', { scaleY: 1.022, duration: 300 })
  foe.sway('tail', -0.05, 0.06, 560)
  foe.sway('armL', -0.05, 0.05, 420)
  foe.sway('armR', 0.05, -0.05, 420)
  // Looks around in short jerks.
  loop(s, foe, 'head', { rotation: { from: 0.04, to: -0.05 }, duration: 110, delay: 500, hold: 620, repeatDelay: 780 })
  loop(s, foe, 'earL', { rotation: -0.2, duration: 70, repeatDelay: 1500 })
  loop(s, foe, 'earR', { rotation: 0.2, duration: 70, delay: 400, repeatDelay: 2100 })
}

const nut = (s: BattleScene, { x, y }: Point) => s.add.image(x, y, 'squirrel.acorn1').setScale(SCALE / 0.5).setDepth(50)

const leaves = (s: BattleScene, x: number, count: number, angle: { min: number; max: number }) =>
  s.burst('petal', { x, y: GROUND - 8 }, count, { tint: [0x8ccf5a, 0xd9a05a], angle, speed: { min: 60, max: 190 }, gravityY: 600, scale: { start: 0.5, end: 0.2 }, lifespan: 500 })

/** Races in with leaps, skids to a stop, and catches an acorn that falls out of the tree. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  const { act, joints, limbs } = foe
  const last = ACORNS[Number(foe.state) - 1]
  const [leaps, leap] = [3, 150]
  act.setPosition(540, 0).setRotation(-0.2)
  limbs.tail.setRotation(0.5) // streams behind it
  joints[last].setVisible(false)
  await s.pause(delay)
  sfx('wind')
  foe.pose({ legL: { rotation: { from: 0.7, to: -0.6 }, yoyo: true, repeat: leaps - 1 }, legR: { rotation: { from: -0.7, to: 0.6 }, yoyo: true, repeat: leaps - 1 } }, leap / 2)
  s.tweens.add({ targets: act, y: -34, duration: leap / 2, ease: 'Sine.out', yoyo: true, repeat: leaps - 1, onRepeat: () => leaves(s, foe.x + act.x + 20, 6, { min: 260, max: 340 }) })
  await s.tween({ targets: act, x: 40, duration: leaps * leap })

  // The brakes: feet first, while its tail swings on over its head.
  const caught = catchPart(s, foe, last, { x: foe.x + 290, y: foe.y - 440 }, 30, 380)
  leaves(s, foe.x - 20, 12, { min: 190, max: 250 })
  foe.pose({ legL: 0.35, legR: 0.25, tail: -0.45, head: -0.1 }, 150, 'Quad.out')
  s.tweens.add({ targets: act, rotation: 0.16, duration: 90, ease: 'Quad.out' })
  await s.tween({ targets: act, x: 0, duration: 190, ease: 'Quad.out' })
  foe.pose({ tail: 0.12, legL: 0, legR: 0, head: 0 }, 170, 'Quad.inOut')
  s.tweens.add({ targets: act, rotation: 0, duration: 170, ease: 'Back.out' })
  await caught

  sfx('pop')
  foe.pose({ tail: 0.22 }, 60, 'Quad.out')
  await s.pause(60)
  foe.relax(220, 0, 'Back.out')
  await s.pause(120)
}

/** Every blow is one acorn from its tail, thrown over its head. */
async function hurl(s: BattleScene, foe: Character, blow: number) {
  const count = Number(foe.state)
  const quick = blow > 0
  foe.pose({ armL: 0.3, fistL: -0.4, body: 0.06, tail: 0.1, brows: { y: 4 } }, quick ? 90 : 210, 'Quad.out')
  await s.tween({ targets: foe.act, x: 14, duration: quick ? 100 : 240, ease: 'Quad.out' })
  foe.joints[ACORNS[count - 1]].setVisible(false)
  foe.state = `${count - 1}` // it is thrown, so it does not also fall
  sfx('wind')
  foe.pose({ armL: -0.9, fistL: 0.9, body: 0 }, 50, 'Linear')
  await s.pause(50)
  foe.pose({ armL: -2.2, fistL: 1.2, body: -0.1 }, 70, 'Linear')
  s.tweens.add({ targets: foe.act, x: -12, duration: 70, ease: 'Quad.out' })
  await s.pause(40)

  const acorn = nut(s, foe.jointPosition('fistL'))
  s.tweens.add({ targets: acorn, rotation: -9, duration: 240 })
  s.tweens.add({ targets: acorn, y: s.hero.center.y - 20 + (blow % 3) * 22, duration: 240, ease: 'Sine.in' })
  await s.tween({ targets: acorn, x: s.hero.x + 24, duration: 240 })
  // It bounces off him, onto the grass.
  s.tweens.add({ targets: acorn, x: '+=70', duration: 420 })
  s.tweens.add({ targets: acorn, y: GROUND - 8, duration: 420, ease: 'Back.in' })
  s.tweens.add({ targets: acorn, alpha: 0, duration: 160, delay: 380, onComplete: () => acorn.destroy() })
  foe.relax(240, 40)
  s.tweens.add({ targets: foe.act, x: 0, duration: 240, delay: 40, ease: 'Sine.inOut' })
}

/** Bends down to the grass, and flicks what it finds onto its tail. */
async function gather(s: BattleScene, foe: Character) {
  foe.pose({ head: 0.08, armR: 0.3, tail: -0.08 }, 150, 'Quad.out')
  await s.tween({ targets: foe.act, y: 6, scaleY: 0.84, scaleX: 1.05, duration: 170, ease: 'Quad.out' })
  sfx('draw')
  leaves(s, foe.x - 50, 5, { min: 220, max: 320 })
  await s.tween({ targets: foe.act, scaleX: { from: 1.03, to: 1.06 }, duration: 60, yoyo: true, repeat: 2 })
  foe.pose({ tail: 0.15, head: -0.06, armR: 0 }, 150, 'Back.out')
  await s.tween({ targets: foe.act, y: 0, scaleX: 1, scaleY: 1, duration: 200, ease: 'Back.out' })
  foe.relax(240, 60)
}

/** New acorns pop onto its tail. When it is hit hard, one falls off. */
function carry(s: BattleScene, foe: Character, now: string, before?: string) {
  ACORNS.forEach((acorn, i) => {
    const has = i < Number(now)
    const had = i < Number(before ?? now)
    foe.joints[acorn].setVisible(has)
    if (has && !had) {
      foe.limbs[acorn].setScale(0)
      foe.pose({ [acorn]: { scaleX: 1, scaleY: 1 } }, 260, 'Back.out', (i % 2) * 130)
      sfx('pop')
    } else if (had && !has) {
      const at = foe.jointPosition(acorn)
      const lost = nut(s, at)
      s.tweens.add({ targets: lost, x: at.x + 46, rotation: 5, duration: 620 })
      s.tweens.add({ targets: lost, y: GROUND + 4, duration: 620, ease: 'Bounce.out' })
      s.tweens.add({ targets: lost, alpha: 0, duration: 300, delay: 900, onComplete: () => lost.destroy() })
    }
  })
}

export const squirrel: Look = {
  rig: 'squirrel', scale: SCALE, height: 146, width: 155, middle: 65,
  remains: { texture: 'glow', tint: FUR },
  enter,
  live,
  attack: hurl,
  special: gather,
  state: { of: ({ acorns }) => `${acorns}`, show: carry },
}
