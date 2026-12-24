import type { School } from '../../combat/cards'
import { colorOf, STAG_COLORS } from '../../combat/enemies'
import { sfx } from '../../sfx'
import type { BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { loop, type Look } from './look'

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

function gallop(foe: Character, stride: number, steps: number) {
  LEGS.forEach((leg, i) => foe.pose({ [leg]: { rotation: { from: i % 2 ? -0.3 : 0.3, to: i % 2 ? 0.3 : -0.3 }, yoyo: true, repeat: steps } }, stride))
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
  s.burst('shard', { x: foe.x - 40, y: foe.y - 6 }, 7, { tint: GLOW[foe.state as School], angle: { min: 200, max: 340 }, speed: { min: 120, max: 280 }, gravityY: 800, scale: { start: 0.24, end: 0.08 }, lifespan: 600 })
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
  remains: { texture: 'shard', tint: Object.values(GLOW) },
  live,
  attack: charge,
  guard: stamp,
  state: { of: (enemy) => colorOf(enemy)!, show: changeColor },
}
