import Phaser from 'phaser'
import type { SpellId } from '../combat/cards'
import { sfx } from '../sfx'
import { GROUND, STAGE_H, STAGE_W, type BattleScene, type Point } from './BattleScene'
import type { Character } from './Character'

/** Shows a spell. Ends when it lands, so the damage appears at the right moment. */
type Cast = (scene: BattleScene, targets: Character[], damage: number) => Promise<void>

const FIRE = [0xffe08a, 0xff8a2b, 0xff4a2a]
const GOLD = [0xfff3a8, 0xffffff]
const HOLY = [0xfff6cf, 0xffe28a, 0xffffff]
const LEAF = [0xb8ffcf, 0x6fe8a8, 0xeafff2]
const MANA = [0xa8ecff, 0x5fb4ff, 0xffffff]
const VIOLET = [0xe59bff, 0x9a5cff]
const PINK = [0xff9be0, 0xff4fb4, 0xffffff]

export const SPELLS: Record<SpellId, Cast> = {
  // ---------------------------------------------------------------- fire

  async fireball(s, [target]) {
    await s.windUp(150)
    sfx('castFire')
    s.thrust()
    await s.pause(80) // the staff points at the foe now
    await missile(s, 'fireball', orb(s), target.center, { scale: 0.68, bend: -90, ms: 330, tint: [0xffc23a, 0xff8a2b, 0xff5a2a], trail: 0.7 })
    sfx('hitFire')
    s.flashColor(0xffa040, 0.25)
    s.ring(target.center, 0xffb03a, 1.3)
    s.burst('glow', target.center, 26, { tint: FIRE, speed: { min: 80, max: 420 }, scale: { start: 1, end: 0 }, blendMode: 'ADD' })
  },

  async kindle(s, [target]) {
    await s.windUp(130)
    sfx('castFire')
    s.thrust()
    await s.pause(80)
    const { x, y } = target.center
    // Three embers land one after the other and catch fire.
    const embers = [-44, 40, 0].map(async (dx, i) => {
      await s.pause(i * 90)
      const spot = { x: x + dx, y: y + 34 - i * 12 }
      await missile(s, 'glow', orb(s), spot, { scale: 0.34, bend: -150 + i * 30, ms: 300, tint: FIRE, trail: 0.3 })
      flare(s, spot, 5)
    })
    await Promise.all(embers)
    sfx('burn')
  },

  /** One ember of a Kindle, and quicker, because you play a lot of them. */
  async cinder(s, [target]) {
    await s.windUp(70)
    sfx('castFire')
    s.thrust()
    await s.pause(50)
    const { x, y } = target.center
    const spot = { x: x + Phaser.Math.Between(-40, 40), y: y + Phaser.Math.Between(5, 40) }
    await missile(s, 'glow', orb(s), spot, { scale: 0.4, bend: Phaser.Math.Between(-150, -60), ms: 240, tint: FIRE, trail: 0.4 })
    flare(s, spot, 8)
    sfx('burn')
  },

  async combust(s, [target], damage) {
    await s.windUp(220)
    sfx('castFire')
    const { center } = target
    await gather(s, center, FIRE, 16, 150, 300)
    s.thrust()
    sfx('boom')
    s.flashColor(0xffa040, damage ? 0.5 : 0.15)
    s.ring(center, 0xffd76a, 1.9)
    s.ring(center, 0xff6a2a, 1.3)
    flare(s, center, 10 + Math.min(damage, 20))
    s.burst('glow', center, 40, { tint: FIRE, speed: { min: 140, max: 620 }, scale: { start: 1.5, end: 0 }, blendMode: 'ADD', lifespan: 700 })
  },

  async stoke(s, [target]) {
    await s.windUp(200)
    sfx('wind')
    s.thrust()
    const from = orb(s)
    const { x, y } = target.center
    const gusts = [-40, 0, 40].map((dy, i) => missile(s, 'glow', from, { x, y: y + dy + 20 }, { scale: 0.3, bend: i * 40 - 60, ms: 300 + i * 40, tint: [0xffffff, 0xfff0d8], trail: 0.45 }))
    await Promise.all(gusts)
    sfx('hitFire')
    for (const dx of [-60, 0, 60]) flare(s, { x: x + dx, y: y + 40 }, 8, 1.4)
    s.flashColor(0xffa040, 0.2)
  },

  async flameWave(s, targets) {
    await s.windUp(220)
    sfx('castFire')
    s.thrust()
    const end = Math.max(...targets.map((t) => t.x)) + 70
    // The wave gets higher on its way.
    for (let x = s.hero.x + 90; x <= end; x += 70) {
      const height = 0.7 + ((x - s.hero.x) / (end - s.hero.x)) * 1.1
      flare(s, { x, y: GROUND - 26 }, 8, height)
      s.burst('glow', { x, y: GROUND - 40 }, 6, { tint: FIRE, speedY: { min: -340, max: -120 }, speedX: { min: 0, max: 160 }, scale: { start: height, end: 0 }, blendMode: 'ADD', lifespan: 460 })
      await s.pause(42)
    }
    sfx('hitFire')
    s.flashColor(0xffa040, 0.3)
  },

  // ---------------------------------------------------------------- storm

  async lightning(s, targets) {
    await s.windUp(200)
    s.thrust(-0.5)
    s.ring(orb(s), 0xfff0a0, 0.6)
    await s.pause(110)
    sfx('hitLightning')
    s.flashColor(0xfffbe0, 0.5)
    for (const { center } of targets) strike(s, center)
  },

  async spark(s, [target]) {
    await s.windUp(70)
    s.thrust()
    await s.pause(60)
    zap(s, target.center)
  },

  async thunderstorm(s, [target], damage) {
    await s.windUp(260)
    s.thrust(-0.5)
    const dark = dim(s, 0x1c2748, 0.45)
    s.ring(orb(s), 0xfff0a0, 0.8)
    await s.pause(200)
    // One bolt for every card you played.
    const bolts = Phaser.Math.Clamp(Math.round(damage / 3), 1, 10)
    for (let i = 0; i < bolts; i++) {
      const { x, y } = target.center
      sfx('hitLightning')
      s.flashColor(0xfffbe0, 0.3)
      strike(s, { x: x + (i === bolts - 1 ? 0 : Phaser.Math.Between(-70, 70)), y })
      if (i < bolts - 1) await s.pause(Math.max(70, 150 - i * 12))
    }
    dark.fade()
  },

  async tailwind(s) {
    await s.windUp(100)
    sfx('wind')
    s.thrust(-0.2)
    const { x } = s.hero
    // Two streaks of wind go round the mage on their way up.
    const streaks = [0, Math.PI].map((start) => {
      const wind = s.add
        .particles(0, 0, 'glow', { scale: { start: 0.42, end: 0 }, alpha: { start: 0.8, end: 0 }, tint: [0xffffff, 0xcff1ff], lifespan: 340, frequency: 9 })
        .setDepth(51)
      return new Promise<void>((done) => {
        s.tweens.addCounter({
          from: 0,
          to: 1,
          duration: 520,
          onUpdate: (tween) => {
            const t = tween.getValue() ?? 1
            wind.particleX = x + Math.cos(start + t * 9) * 92
            wind.particleY = GROUND - 20 - t * 230 + Math.sin(start + t * 9) * 18
          },
          onComplete: () => {
            wind.stop()
            s.time.delayedCall(500, () => wind.destroy())
            done()
          },
        })
      })
    })
    s.burst('petal', { x, y: GROUND - 60 }, 9, { speed: { min: 60, max: 220 }, gravityY: -160, rotate: { start: 0, end: 360 }, scale: { start: 0.6, end: 0.2 }, lifespan: 1000 })
    await Promise.all(streaks)
  },

  async staticCharge(s) {
    await s.windUp(160)
    sfx('spark')
    s.thrust(-0.4)
    const from = orb(s)
    s.ring(from, 0xffe27a, 0.8)
    const { center } = s.hero
    for (let i = 0; i < 4; i++) {
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2)
      const end = { x: center.x + Math.cos(angle) * 105, y: center.y + Math.sin(angle) * 100 }
      bolt(s, () => zigzag(from, end, 6, 16), 0.45)
      s.burst('spark', end, 5, { tint: GOLD, speed: { min: 60, max: 200 }, scale: { start: 0.5, end: 0 } })
      await s.pause(75)
    }
  },

  // ---------------------------------------------------------------- ward

  async shield(s) {
    await s.windUp(110)
    sfx('shield')
    s.thrust()
    await bubble(s)
  },

  async shatter(s, [target], damage) {
    await s.windUp(110)
    sfx('shield')
    s.thrust()
    await bubble(s, true)
    const { center } = s.hero
    sfx('shatter')
    s.ring(center, 0xd5f0ff, 1.5)
    s.flashColor(0xcfeaff, 0.25)
    s.burst('spark', center, 20, { tint: MANA, speed: { min: 120, max: 420 }, lifespan: 700 })
    // The more block, the more shards.
    const shards = Phaser.Math.Clamp(Math.round(damage / 2), 3, 12)
    await Promise.all(
      Array.from({ length: shards }, (_, i) => {
        const angle = (i / shards) * Math.PI * 2
        const from = { x: center.x + Math.cos(angle) * 92, y: center.y + Math.sin(angle) * 92 }
        return missile(s, 'gem', from, target.center, { scale: 0.6, bend: Math.sin(angle) * 120, ms: 280 + i * 16, tint: MANA, trail: 0.3, spin: 540 })
      }),
    )
    sfx('hitArcane')
    s.ring(target.center, 0xbfe9ff, 1.2)
    s.burst('spark', target.center, 14 + shards, { tint: MANA, speed: { min: 120, max: 460 } })
  },

  async healingRain(s) {
    await s.windUp(130)
    sfx('shield')
    s.thrust(-0.4)
    const { x } = s.hero
    const rain = s.add
      .particles(x, GROUND - 330, 'drop', { x: { min: -95, max: 95 }, speedY: { min: 420, max: 520 }, scale: { min: 0.3, max: 0.55 }, alpha: { start: 1, end: 0.5 }, tint: LEAF, lifespan: 600, frequency: 18 })
      .setDepth(51)
    s.time.delayedCall(650, () => rain.stop())
    s.time.delayedCall(1400, () => rain.destroy())
    await s.pause(520)
    ripple(s, 0x9dffc8)
  },

  async moonwell(s) {
    await s.windUp(180)
    sfx('shield')
    s.thrust(-0.4)
    ripple(s, 0x8ff0ff)
    s.burst('glow', { x: s.hero.x, y: GROUND - 20 }, 26, { x: { min: -90, max: 90 }, speed: 0, speedY: { min: -260, max: -120 }, tint: [0x8ff0ff, 0xcffaff], scale: { start: 0.5, end: 0 }, lifespan: 900 })
    await s.pause(260)
    await bubble(s)
  },

  async radiance(s, [target], damage) {
    await s.windUp(220)
    sfx('heal')
    s.thrust(-0.5)
    await gather(s, orb(s), HOLY, 12, 110, 240)
    const { x, y } = target.center
    const width = 1.2 + Math.min(damage, 20) * 0.09
    const beam = s.add.image(x, y - 120, 'glow').setTint(0xffe9a0).setBlendMode('ADD').setScale(0.1, 13).setDepth(50)
    const core = s.add.image(x, y - 120, 'glow').setBlendMode('ADD').setScale(0.05, 12).setDepth(50)
    s.tweens.add({ targets: core, scaleX: width * 0.5, duration: 120, ease: 'Quad.out' })
    await s.tween({ targets: beam, scaleX: width, duration: 140, ease: 'Quad.out' })
    sfx('hitArcane')
    s.flashColor(0xfff2c0, 0.4)
    s.ring({ x, y }, 0xffe9a0, 1.4)
    s.burst('spark', { x, y }, 22, { tint: HOLY, speed: { min: 100, max: 420 }, gravityY: -100 })
    s.tweens.add({ targets: [beam, core], scaleX: 0, alpha: 0, duration: 420, delay: 120, onComplete: () => [beam, core].forEach((light) => light.destroy()) })
  },

  // ---------------------------------------------------------------- arcane

  async arcane(s, [target]) {
    sfx('castArcane')
    const at = orb(s)
    const halo = s.add.image(at.x, at.y, 'ring').setTint(0xe59bff).setScale(0.9).setAlpha(0).setDepth(50)
    s.tweens.add({ targets: halo, scale: 0.05, alpha: 1, duration: 330, ease: 'Quad.in', onComplete: () => halo.destroy() })
    await s.windUp(340)
    s.thrust()
    await s.pause(80)
    const from = orb(s)
    await Promise.all([-190, -95, 0, 80, 150].map((bend, i) => missile(s, 'arcane', from, target.center, { scale: 0.5, bend, ms: 360 + i * 14, tint: VIOLET, trail: 0.5, spin: 360 })))
    sfx('hitArcane')
    s.flashColor(0xd9a0ff, 0.35)
    s.ring(target.center, 0xe59bff, 1.7)
    s.ring(target.center, 0xffffff, 1)
    s.burst('spark', target.center, 28, { tint: [0xffffff, 0xe59bff, 0xb47bff], speed: { min: 120, max: 520 }, scale: { start: 0.9, end: 0 }, lifespan: 700 })
  },

  async focus(s) {
    sfx('castArcane')
    void s.windUp(320)
    await gather(s, orb(s), MANA, 22, 170, 520)
    s.thrust(-0.2)
    s.ring(orb(s), 0x9fdcff, 1)
    s.burst('glow', orb(s), 8, { tint: MANA, speed: { min: 20, max: 90 }, scale: { start: 0.5, end: 0 } })
  },

  async darkBargain(s) {
    await s.windUp(140)
    sfx('dark')
    smoke(s)
    await gather(s, orb(s), VIOLET, 14, 120, 320)
    s.thrust(-0.2)
    s.ring(orb(s), 0xb06cff, 0.9)
  },

  async shadowPact(s) {
    await s.windUp(140)
    sfx('dark')
    smoke(s)
    await gather(s, orb(s), PINK, 10, 90, 260)
    s.thrust(-0.2)
    s.ring(orb(s), 0x7fd0ff, 1.1)
    s.burst('glow', orb(s), 18, { tint: MANA, speed: { min: 60, max: 240 }, scale: { start: 0.7, end: 0 } })
  },

  async soulDrain(s, [target]) {
    await s.windUp(200)
    sfx('dark')
    s.thrust()
    await s.pause(80)
    await missile(s, 'arcane', orb(s), target.center, { scale: 0.6, bend: 60, ms: 300, tint: PINK, trail: 0.6, spin: 360 })
    sfx('hitArcane')
    s.ring(target.center, 0xff7fd0, 1.3)
    s.burst('spark', target.center, 16, { tint: PINK, speed: { min: 100, max: 360 } })
    // Its strength flows back to the mage while the damage shows.
    for (let i = 0; i < 6; i++) {
      s.time.delayedCall(i * 45, () => void missile(s, 'glow', target.center, s.hero.center, { scale: 0.3, bend: i % 2 ? -130 + i * 10 : 90 - i * 10, ms: 420, tint: [0x7ff0dc, 0xc9fff4], trail: 0.35 }))
    }
  },

  async vengeance(s, [target], damage) {
    await s.windUp(260)
    sfx('dark')
    smoke(s)
    await gather(s, orb(s), PINK, 14, 130, 260)
    s.thrust()
    const { x, y } = target.center
    const size = 0.8 + Math.min(damage, 28) / 40
    for (const [from, to] of [[{ x: x - 110 * size, y: y - 100 * size }, { x: x + 110 * size, y: y + 100 * size }], [{ x: x + 110 * size, y: y - 100 * size }, { x: x - 110 * size, y: y + 100 * size }]]) {
      sfx('slash')
      slash(s, from, to, 13 * size)
      await s.pause(110)
    }
    sfx('hitArcane')
    s.flashColor(0xff70c0, 0.3)
    s.burst('spark', { x, y }, 24, { tint: PINK, speed: { min: 160, max: 540 } })
  },

  async supernova(s, [target]) {
    const { x, y } = target.center
    const star = { x, y: y - 40 }
    sfx('castArcane')
    const dark = dim(s, 0x1a0f3a, 0.68)
    void s.windUp(600)
    const core = s.add.image(star.x, star.y, 'glow').setTint(0xd9b0ff).setBlendMode('ADD').setScale(0.1).setDepth(50)
    s.tweens.add({ targets: core, scale: 3.4, duration: 900, ease: 'Cubic.in' })
    void gather(s, star, [...VIOLET, ...MANA], 34, 300, 850)
    await s.pause(900)
    // It folds into one small point, and then...
    await s.tween({ targets: core, scale: 0.15, duration: 170, ease: 'Back.in' })
    s.thrust()
    await s.pause(90)
    core.destroy()
    sfx('boom')
    sfx('hitArcane')
    dark.fade()
    s.flashColor(0xffffff, 0.95, 700)
    for (const [color, size, delay] of [[0xffffff, 2.2, 0], [0xe59bff, 3.6, 70], [0xff8fe0, 5, 160]]) s.time.delayedCall(delay, () => s.ring(star, color, size, 800))
    s.burst('glow', star, 46, { tint: [...VIOLET, ...PINK], speed: { min: 120, max: 760 }, scale: { start: 1.8, end: 0 }, blendMode: 'ADD', lifespan: 1100 })
    s.burst('spark', star, 44, { tint: [0xffffff, 0xffe9a0, 0xe59bff], speed: { min: 200, max: 900 }, scale: { start: 1.1, end: 0 }, lifespan: 1200 })
  },
}

// ---------------------------------------------------------------- parts that spells share

const orb = (s: BattleScene) => s.hero.jointPosition('orb')

/** A small bolt from the staff to a foe. Also used for the extra damage of Static Charge. */
export function zap(s: BattleScene, to: Point) {
  sfx('spark')
  const from = orb(s)
  bolt(s, () => zigzag(from, to, 8, 20), 0.6)
  s.burst('spark', to, 9, { tint: GOLD, speed: { min: 100, max: 320 }, scale: { start: 0.6, end: 0 } })
}

/** Lightning from the sky, with a side branch. */
export function strike(s: BattleScene, at: Point) {
  let mid: Point = at
  bolt(s, () => {
    const main = zigzag({ x: at.x + Phaser.Math.Between(-50, 50), y: -20 }, at, 9, 34)
    mid = main[4]
    return main
  })
  bolt(s, () => zigzag(mid, { x: mid.x + Phaser.Math.Between(-130, 130), y: mid.y + 110 }, 4, 18), 0.5)
  s.burst('spark', at, 16, { tint: GOLD, speed: { min: 160, max: 460 }, scale: { start: 0.7, end: 0 } })
}

/** Draws a new zigzag a few times, so it flickers. */
function bolt(s: BattleScene, shape: () => Phaser.Math.Vector2[], width = 1) {
  const lines = s.add.graphics().setDepth(50)
  let frame = 0
  const draw = () => {
    lines.clear()
    if (frame++ > 4) return void lines.destroy()
    const points = shape()
    for (const [thick, color, alpha] of [[24, 0x8fb8ff, 0.35], [11, 0xffd84a, 1], [5, 0xffffff, 1]]) lines.lineStyle(thick * width, color, alpha).strokePoints(points)
    s.time.delayedCall(55, draw)
  }
  draw()
}

function zigzag(from: Point, to: Point, steps: number, spread: number): Phaser.Math.Vector2[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps
    const off = i === 0 || i === steps ? 0 : Phaser.Math.Between(-spread, spread)
    return new Phaser.Math.Vector2(from.x + (to.x - from.x) * t + off, from.y + (to.y - from.y) * t)
  })
}

interface Flight {
  scale: number
  /** How far the path curves. Negative is upwards. */
  bend: number
  ms: number
  tint: number[]
  /** Size of the glowing trail. */
  trail: number
  /** Degrees it turns on the way. */
  spin?: number
}

/** Something that flies along a curve with a glowing trail. */
export async function missile(s: BattleScene, texture: string, from: Point, to: Point, { scale, bend, ms, tint, trail: size, spin }: Flight) {
  const image = s.add.image(from.x, from.y, texture).setScale(scale * 0.3).setDepth(50)
  if (texture === 'glow' || texture === 'gem') image.setTint(tint[0]) // the others have their own colours
  const trail = s.add
    .particles(0, 0, 'glow', { speed: { min: 5, max: 40 }, scale: { start: size, end: 0 }, alpha: { start: 0.6, end: 0 }, tint, lifespan: 340, frequency: 11 })
    .setDepth(49)
  s.tweens.add({ targets: image, scale, duration: ms * 0.45 })
  if (spin) s.tweens.add({ targets: image, angle: spin, duration: ms })
  const curve = new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(from.x, from.y), new Phaser.Math.Vector2((from.x + to.x) / 2, (from.y + to.y) / 2 + bend), new Phaser.Math.Vector2(to.x, to.y))
  const place = (t: number) => {
    const p = curve.getPoint(t)
    image.setPosition(p.x, p.y)
    if (texture === 'fireball') image.setRotation(curve.getTangent(t).angle())
    // Move the point where particles appear. Moving the emitter would drag the whole trail along.
    trail.particleX = p.x
    trail.particleY = p.y
  }
  place(0)
  await new Promise<void>((done) => {
    s.tweens.addCounter({ from: 0, to: 1, duration: ms, ease: 'Quad.in', onUpdate: (tween) => place(tween.getValue() ?? 1), onComplete: () => done() })
  })
  image.destroy()
  trail.stop()
  s.time.delayedCall(600, () => trail.destroy())
}

/** Lights come from all around and meet in one point. */
async function gather(s: BattleScene, at: Point, tint: number[], count: number, radius: number, ms: number) {
  const lights = Array.from({ length: count }, async (_, i) => {
    const angle = (i / count) * Math.PI * 2 + Phaser.Math.FloatBetween(-0.2, 0.2)
    const far = radius * Phaser.Math.FloatBetween(0.6, 1)
    const light = s.add
      .image(at.x + Math.cos(angle) * far, at.y + Math.sin(angle) * far, 'glow')
      .setTint(tint[i % tint.length])
      .setScale(Phaser.Math.FloatBetween(0.2, 0.42))
      .setAlpha(0)
      .setDepth(51)
    s.tweens.add({ targets: light, alpha: 1, duration: ms * 0.3 })
    await s.tween({ targets: light, x: at.x, y: at.y, scale: 0.1, duration: ms * Phaser.Math.FloatBetween(0.7, 1), ease: 'Cubic.in' })
    light.destroy()
  })
  await Promise.all(lights)
}

/** Real flames that shoot up. */
function flare(s: BattleScene, at: Point, count: number, size = 1) {
  s.burst('flame', at, count, { x: { min: -26, max: 26 }, speedX: { min: -70, max: 70 }, speedY: { min: -260 * size, max: -60 }, rotate: { min: -18, max: 18 }, scale: { start: 0.62 * size, end: 0.05 }, alpha: { start: 0.95, end: 0 }, lifespan: { min: 380, max: 700 } })
}

/** The bubble around the mage. With `burst` it swells and is gone at once. */
async function bubble(s: BattleScene, burst = false) {
  const { x, y } = s.hero.center
  const image = s.add.image(x + 6, y - 6, 'shieldBubble').setScale(0.1).setAlpha(0.95).setDepth(50)
  s.burst('spark', { x, y }, 14, { tint: 0xcfeeff, speed: { min: 120, max: 260 }, gravityY: -120, scale: { start: 0.6, end: 0 }, lifespan: 800 })
  await s.tween({ targets: image, scale: 0.73, duration: 260, ease: 'Back.out' })
  if (burst) {
    await s.tween({ targets: image, scale: 0.86, duration: 110, ease: 'Quad.in' })
    image.destroy()
  } else {
    s.tweens.add({ targets: image, alpha: 0, scale: 0.79, duration: 420, delay: 160, onComplete: () => image.destroy() })
  }
}

/** A circle of light over the grass around the mage. */
function ripple(s: BattleScene, color: number) {
  for (const delay of [0, 170]) {
    const circle = s.add.image(s.hero.x, GROUND, 'ring').setTint(color).setScale(0.15, 0.04).setAlpha(0.95)
    s.tweens.add({ targets: circle, scaleX: 0.95, scaleY: 0.24, alpha: 0, duration: 750, delay, ease: 'Quad.out', onComplete: () => circle.destroy() })
  }
}

/** Dark magic curls up around the mage. */
function smoke(s: BattleScene) {
  s.burst('glow', { x: s.hero.x, y: GROUND - 16 }, 22, { x: { min: -80, max: 80 }, speed: 0, speedX: { min: -24, max: 24 }, speedY: { min: -210, max: -70 }, tint: [0x7a3fd0, 0x4a2390, 0xb06cff], scale: { start: 0.9, end: 0.2 }, alpha: { start: 0.6, end: 0 }, lifespan: 900 })
}

/** A bright cut that is thin at both ends. */
function slash(s: BattleScene, from: Point, to: Point, width: number) {
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  const side = { x: -(to.y - from.y) / length, y: (to.x - from.x) / length }
  const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
  const cut = s.add.graphics().setDepth(51)
  for (const [scale, color, alpha] of [[2, 0xff3fae, 0.55], [1, 0xff9be0, 1], [0.45, 0xffffff, 1]]) {
    const w = width * scale
    cut.fillStyle(color, alpha).fillPoints([from, { x: mid.x + side.x * w, y: mid.y + side.y * w }, to, { x: mid.x - side.x * w, y: mid.y - side.y * w }].map(({ x, y }) => new Phaser.Math.Vector2(x, y)), true)
  }
  s.tweens.add({ targets: cut, alpha: 0, duration: 260, delay: 130, onComplete: () => cut.destroy() })
}

/** Makes the meadow darker behind a big spell. */
function dim(s: BattleScene, color: number, alpha: number) {
  const sheet = s.add.rectangle(STAGE_W / 2, STAGE_H / 2, STAGE_W + 100, STAGE_H + 100, color).setAlpha(0).setDepth(45)
  s.tweens.add({ targets: sheet, alpha, duration: 260 })
  return {
    fade: () => {
      s.tweens.killTweensOf(sheet)
      s.tweens.add({ targets: sheet, alpha: 0, duration: 450, onComplete: () => sheet.destroy() })
    },
  }
}
