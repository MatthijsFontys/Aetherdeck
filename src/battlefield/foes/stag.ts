import type { School } from '../../combat/cards'
import { colorOf, STAG_COLORS } from '../../combat/enemies'
import { sfx } from '../../sfx'
import { GROUND, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { loop, rest, type Look } from './look'

/** The crystals, from the head down, and where they are from the middle of the body. Every colour has its own set. */
const CRYSTALS = { antlers: { x: -66, y: -118 }, mane: { x: -14, y: -62 }, crystals: { x: 24, y: -32 }, gem: { x: -53, y: 2 } }
const GLOW: Record<School, number> = { fire: 0xff6a3d, storm: 0xffcf3a, ward: 0x4fb4ff, arcane: 0xa866ff }
const LEGS = ['legFrontL', 'legBackR', 'legFrontR', 'legBackL']

const part = (crystal: string, color: string) => crystal + color[0].toUpperCase() + color.slice(1)

function live(s: BattleScene, foe: Character) {
  loop(s, foe, 'body', { scaleY: 1.02, duration: 750 })
  foe.sway('neck', -0.025, 0.03, 1100)
  // It looks up, waits, and looks down again.
  loop(s, foe, 'head', { rotation: -0.12, duration: 360, delay: 900, hold: 1300, repeatDelay: 1900 })
  loop(s, foe, 'earR', { rotation: 0.24, duration: 90, repeatDelay: 2300 })
  loop(s, foe, 'earL', { rotation: -0.2, duration: 90, delay: 700, repeatDelay: 3100 })
  loop(s, foe, 'tail', { rotation: -0.28, duration: 170, repeatDelay: 1500 })
  // Scrapes the ground with its front leg.
  loop(s, foe, 'legFrontL', { rotation: 0.3, duration: 210, delay: 1600, repeatDelay: 2700 })
  for (const color of STAG_COLORS) loop(s, foe, part('gem', color), { scale: 1.07, alpha: 0.82, duration: 700 })
}

function gallop(foe: Character, stride: number, steps: number, reach = 0.3) {
  LEGS.forEach((leg, i) => foe.pose({ [leg]: { rotation: { from: i % 2 ? -reach : reach, to: i % 2 ? reach : -reach }, yoyo: true, repeat: steps } }, stride))
}

/** Crystals shoot up out of the grass, in a fan around the tallest one. `sizes` is in stage units. */
function sprout(s: BattleScene, field: Phaser.GameObjects.Container, x: number, tint: number, sizes: number[]) {
  sizes.forEach((size, i) => {
    const side = i % 2 ? 1 : -1
    const lean = side * Math.ceil(i / 2)
    const crystal = s.add.image(x + lean * size * 0.24, GROUND + 6, 'gem').setOrigin(0.5, 0.9).setTint(tint).setRotation(lean * 0.3).setDisplaySize(size * 0.4, size)
    field.addAt(crystal, 0)
    s.tweens.add({ targets: crystal, scaleY: { from: 0, to: crystal.scaleY }, duration: 170, delay: i * 25, ease: 'Back.out' })
  })
}

/** Gallops in while crystals grow in its footsteps, leaps over the last bit, and lowers its antlers. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  const tint = GLOW[foe.state as School]
  const field = s.add.container()
  s.children.moveBelow(field, foe.root)
  s.events.once('sleep', () => field.destroy())
  foe.act.x = 560
  await rest(s, delay)

  sfx('wind')
  gallop(foe, 85, 4, 0.6)
  foe.pose({ body: { rotation: { from: 0.05, to: -0.05 }, yoyo: true, repeat: 4 } }, 85)
  s.tweens.add({ targets: foe.act, y: -14, duration: 85, ease: 'Sine.out', yoyo: true, repeat: 2 })
  s.tweens.add({ targets: foe.act, x: 190, duration: 460 })
  for (let i = 0; i < 4; i++) {
    await rest(s, 115)
    sprout(s, field, foe.x + foe.act.x + 60, tint, [52, 38, 30])
  }

  foe.pose({ body: 0.16, neck: 0.1, legFrontL: 0.75, legFrontR: 0.55, legBackL: -0.55, legBackR: -0.4 }, 130, 'Quad.out')
  s.tweens.chain({ targets: foe.act, tweens: [{ y: -115, duration: 170, ease: 'Quad.out' }, { y: 0, duration: 150, ease: 'Quad.in' }] })
  s.tweens.add({ targets: foe.act, x: 0, duration: 320 })
  await rest(s, 180)
  foe.pose({ body: -0.08, legFrontL: -0.15, legFrontR: 0, legBackL: 0.2, legBackR: 0.1 }, 140, 'Quad.in')
  await rest(s, 140)

  // The landing. It stands proud in the light of its crystals.
  sfx('shield')
  s.ring({ x: foe.x - 10, y: foe.center.y }, tint, 2.6, 480)
  sprout(s, field, foe.x - 130, tint, [92, 66, 58, 40])
  sprout(s, field, foe.x + 125, tint, [118, 84, 76, 50])
  const light = s.add.image(foe.x - 10, foe.center.y, 'glow').setTint(tint)
  field.addAt(light, 0)
  s.tweens.add({ targets: light, scale: { from: 2, to: 8 }, alpha: { from: 1, to: 0 }, duration: 500, ease: 'Quad.out' })
  foe.pose({ body: 0, neck: 0.12, head: 0.08, legFrontL: 0, legFrontR: 0, legBackL: 0, legBackR: 0 }, 170, 'Back.out')
  await rest(s, 330)

  // The crystals burst as it lowers its antlers.
  foe.pose({ neck: -0.3, head: -0.2, legFrontL: -0.2 }, 170, 'Quad.inOut')
  await rest(s, 120)
  for (const { x } of field.list.filter((crystal) => crystal !== light) as Phaser.GameObjects.Image[]) s.burst('gem', { x, y: GROUND - 26 }, 2, { tint, y: { min: -36, max: 16 }, angle: { min: 210, max: 330 }, speed: { min: 90, max: 260 }, gravityY: 800, rotate: { start: 0, end: 200 }, scale: { start: 0.3, end: 0.08 }, lifespan: 520 })
  field.destroy()
  await rest(s, 190)
  foe.relax(260)
}

/** Rears up, charges with its antlers down and throws its head up. The second blow is another swing. */
async function charge(s: BattleScene, foe: Character, blow: number) {
  const reach = s.hero.x + 205 - foe.x
  if (blow === 0) {
    foe.pose({ body: 0.15, neck: 0.06, legFrontL: -0.35, legFrontR: 0.45 }, 260, 'Quad.out')
    await s.tween({ targets: foe.act, x: 16, duration: 330, ease: 'Quad.out' })
    sfx('wind')
    foe.pose({ body: 0, neck: -0.34, head: -0.22 }, 200, 'Quad.in')
    gallop(foe, 80, 2)
    s.tweens.add({ targets: foe.act, y: -12, duration: 95, ease: 'Sine.out', yoyo: true, repeat: 1 })
    await s.tween({ targets: foe.act, x: reach, duration: 400, ease: 'Quad.in' })
  } else {
    foe.pose({ body: 0, neck: -0.34, head: -0.22 }, 200, 'Quad.out')
    await s.tween({ targets: foe.act, x: reach + 60, y: 0, duration: 210, ease: 'Quad.out' })
    await s.tween({ targets: foe.act, x: reach - 8, duration: 110, ease: 'Quad.in' })
  }
  sfx('slash')
  foe.pose({ body: 0.05, neck: 0.1, head: 0.12, legFrontL: 0, legFrontR: 0, legBackL: 0, legBackR: 0 }, 110, 'Quad.out')
  s.tweens.add({ targets: foe.act, x: 0, y: 0, duration: 520, delay: 170, ease: 'Sine.inOut' })
  foe.relax(380, 230)
}

/** Stamps on the ground, and its crystals light up. */
async function stamp(s: BattleScene, foe: Character) {
  foe.pose({ body: 0.1, legFrontL: -0.4, legFrontR: 0.3 }, 210, 'Quad.out')
  await s.pause(260)
  foe.pose({ body: 0, legFrontL: 0.1, legFrontR: 0 }, 100, 'Quad.in')
  await s.pause(100)
  s.shine(foe)
  s.burst('gem', { x: foe.x - 40, y: foe.y - 6 }, 7, { tint: GLOW[foe.state as School], angle: { min: 200, max: 340 }, speed: { min: 120, max: 280 }, gravityY: 800, scale: { start: 0.24, end: 0.08 }, lifespan: 600 })
  foe.relax(300, 120)
  await s.pause(350)
}

/** The new colour starts at the tips of the antlers and flows down to the chest. */
function changeColor(s: BattleScene, foe: Character, now: string, before?: string) {
  const covers = STAG_COLORS.indexOf(now as School) > STAG_COLORS.indexOf(before as School)
  if (before) sfx('relic')
  Object.entries(CRYSTALS).forEach(([crystal, at], i) => {
    const next = part(crystal, now)
    foe.joints[next].setVisible(true)
    if (!before) return void STAG_COLORS.forEach((color) => foe.joints[part(crystal, color)].setVisible(color === now))

    const last = part(crystal, before)
    const delay = 200 + i * 120 // first it walks back to its place
    // Two half faded crystals are see-through. So the front one fades, and the one behind it stays as it is.
    const fading = foe.limbs[covers ? next : last].setAlpha(covers ? 0 : 1)
    const done = () => {
      foe.joints[last].setVisible(false)
      fading.setAlpha(1)
    }
    s.tweens.add({ targets: fading, alpha: covers ? 1 : 0, duration: 260, delay, onComplete: done })
    s.time.delayedCall(delay, () => {
      const spot = { x: foe.center.x + at.x, y: foe.center.y + at.y }
      const light = s.add.image(spot.x, spot.y, 'glow').setTint(GLOW[now as School]).setScale(0.6).setAlpha(0.95).setDepth(50)
      s.tweens.add({ targets: light, scale: crystal === 'antlers' ? 4 : 2.4, alpha: 0, duration: 520, ease: 'Quad.out', onComplete: () => light.destroy() })
      s.burst('spark', spot, crystal === 'antlers' ? 12 : 5, { tint: [GLOW[now as School], 0xffffff], x: { min: -50, max: 50 }, y: { min: -40, max: 40 }, speed: { min: 20, max: 110 }, scale: { start: 0.5, end: 0 }, lifespan: 700 })
    })
  })
}

export const stag: Look = {
  rig: 'stag', scale: 0.257, height: 266, width: 231, middle: 110,
  remains: { texture: 'gem', tint: Object.values(GLOW) },
  enter,
  live,
  attack: charge,
  guard: stamp,
  state: { of: (enemy) => colorOf(enemy)!, show: changeColor },
}
