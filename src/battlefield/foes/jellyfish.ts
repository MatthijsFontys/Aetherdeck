import Phaser from 'phaser'
import { sfx } from '../../sfx'
import { GROUND, STAGE_H, STAGE_W, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { BUBBLES, float, jump, loop, rest, type Look } from './look'

function jelly(s: BattleScene, foe: Character) {
  float(s, foe, 12, 1700)
  // The bell squeezes as it floats up, like a real jellyfish.
  loop(s, foe, 'bell', { scaleX: 0.965, scaleY: 1.04, duration: 850 })
  loop(s, foe, 'skirt', { scaleX: 1.03, scaleY: 0.95, duration: 850 })
  loop(s, foe, 'aura', { scale: 1.04, alpha: 0.75, duration: 1700 })
  for (let i = 0; i < 9; i++) {
    foe.sway(`tentacle${i}`, -0.1, 0.1, 1400 + i * 110, i * 160)
    loop(s, foe, `tentacle${i}`, { scaleY: 1.08, duration: 1700, delay: 220 })
  }
  foe.sway('antennaL', -0.09, 0.07, 1600)
  foe.sway('antennaR', -0.07, 0.09, 1800, 200)
  // The wind around it drifts at its own pace.
  loop(s, foe, 'swirlL', { x: '-=30', alpha: 0.45, duration: 2600 })
  loop(s, foe, 'swirlR', { x: '+=34', alpha: 0.45, duration: 3000, delay: 500 })
  loop(s, foe, 'wispL', { x: '-=22', y: '-=10', duration: 2900 })
  loop(s, foe, 'wispR', { x: '+=26', y: '-=12', duration: 3300, delay: 300 })
  loop(s, foe, 'sparkL', { scale: 0.6, alpha: 0.5, duration: 1300 })
  loop(s, foe, 'sparkR', { scale: 0.7, alpha: 0.6, duration: 1600, delay: 700 })
}

function queen(s: BattleScene, foe: Character) {
  float(s, foe, 9, 2300)
  loop(s, foe, 'bell', { scaleX: 0.975, scaleY: 1.03, duration: 1150 })
  for (const part of ['skirt', 'train']) loop(s, foe, part, { scaleX: 1.025, scaleY: 0.96, duration: 1150 })
  loop(s, foe, 'aura', { scale: 1.05, alpha: 0.7, duration: 2300 })
  for (let i = 0; i < 9; i++) foe.sway(`tentacle${i}`, -0.08, 0.08, 1900 + i * 130, i * 170)
  foe.sway('armL', -0.09, 0.11, 2500)
  foe.sway('armR', -0.11, 0.09, 2700, 300)
  foe.sway('antennaL', -0.06, 0.05, 2000)
  foe.sway('antennaR', -0.05, 0.06, 2200, 250)
  loop(s, foe, 'sparkL', { scale: 0.6, alpha: 0.5, duration: 1500 })
  loop(s, foe, 'sparkR', { scale: 0.7, alpha: 0.6, duration: 1900, delay: 700 })
}

/** A small cloud drifts in and squeezes itself together, until the jelly bounces out of it and opens like an umbrella. */
async function burstOutOfCloud(s: BattleScene, foe: Character, delay: number) {
  const { act, shadow, center } = foe
  const cloud = s.add.image(foe.x + 560, center.y, 'scenery.cloud2').setDisplaySize(250, 124).setTint(0xf0e8ff).setDepth(49)
  s.events.once('sleep', () => cloud.destroy())
  const { scaleX, scaleY } = cloud
  act.setScale(0)
  shadow.setAlpha(0)
  await rest(s, delay)

  s.tweens.add({ targets: shadow, alpha: 1, duration: 420 })
  s.tweens.add({ targets: cloud, x: foe.x, duration: 430, ease: 'Back.out', easeParams: [1.1] })
  await rest(s, 450)
  s.tweens.add({ targets: cloud, scaleX: scaleX * 0.78, scaleY: scaleY * 0.86, duration: 130, ease: 'Quad.out' })
  await rest(s, 140)

  sfx('pop')
  s.burst('glow', center, 20, { tint: [0xffffff, 0xf0e8ff], x: { min: -60, max: 60 }, speed: { min: 60, max: 420 }, scale: { start: 1.9, end: 0.3 }, alpha: { start: 1, end: 0 }, lifespan: 420 })
  cloud.destroy()
  act.setPosition(0, 20).setScale(0.45, 0.6)
  s.tweens.chain({
    targets: act,
    tweens: [
      { y: -85, scaleX: 0.84, scaleY: 1.16, duration: 170, ease: 'Quad.out' },
      { y: 10, scaleX: 1.15, scaleY: 0.87, duration: 220, ease: 'Sine.in' },
      { y: 0, scaleX: 1, scaleY: 1, duration: 280, ease: 'Back.out' },
    ],
  })
  await rest(s, 390)
  // That shakes the last rain off.
  for (const [side, angle] of [[-1, { min: 190, max: 235 }], [1, { min: 305, max: 350 }]] as const) {
    s.burst('drop', { x: foe.x + side * 62, y: center.y }, 6, { tint: 0x9fd8ff, angle, speed: { min: 130, max: 300 }, gravityY: 750, scale: { start: 0.36, end: 0.16 }, lifespan: 560 })
  }
  await rest(s, 160)
}

const STARLIGHT = [0xffffff, 0xe0c8ff, 0xffc4ea, 0xb9e4ff]
/** Arms and tentacles hang straight down, close together. */
const FOLDED = {
  armL: -1.15, armR: 1.15, antennaL: -0.3, antennaR: 0.3,
  tentacle0: { rotation: -0.42, x: 60 }, tentacle1: { rotation: 0.42, x: -60 }, tentacle2: { rotation: -0.32, x: 40 }, tentacle3: { rotation: 0.32, x: -40 }, tentacle4: -0.12, tentacle5: 0.12, tentacle6: -0.2, tentacle7: 0.2,
  skirt: { scaleX: 0.8 }, train: { scaleX: 0.75 }, aura: { scaleX: 0.72 }, bell: { scaleX: 0.92, scaleY: 1.05 }, eyes: { scaleY: 0.05 },
}

/** Dusk falls, the stars gather and the Queen comes down with her eyes closed. Then she opens them, and her light brings the day back. */
async function descend(s: BattleScene, foe: Character, delay: number) {
  const { root, act, shadow, x, middle } = foe
  const night = s.add.rectangle(STAGE_W / 2, STAGE_H / 2, STAGE_W + 100, STAGE_H + 100, 0x7f84ff).setBlendMode('MULTIPLY').setAlpha(0).setDepth(61)
  const sky = s.add.container().setDepth(61)
  root.setDepth(62)
  const dawn = () => {
    s.events.off('sleep', dawn)
    night.destroy()
    sky.destroy()
    root.setDepth(0)
    s.children.moveAbove(root, shadow)
  }
  s.events.once('sleep', dawn)
  foe.pose(FOLDED, 0)
  act.setPosition(0, -580)
  shadow.setAlpha(0)
  await rest(s, delay)

  s.tweens.add({ targets: night, alpha: 0.8, duration: 380, ease: 'Sine.out' })
  const halo = s.add.image(x, -330, 'glow').setTint(0xc79bff).setScale(9).setAlpha(0.75)
  sky.add(halo)
  const hover = { x, y: GROUND - middle - 40 }
  for (let i = 0; i < 26; i++) {
    const star = s.add.image(60 + ((i * 397) % 1160), 36 + ((i * 131) % 250), 'spark').setTint(STARLIGHT[i % 4]).setScale(0)
    sky.add(star)
    const size = 0.35 + ((i * 7) % 10) * 0.05
    s.tweens.chain({
      targets: star,
      tweens: [
        { scale: size, rotation: 0.5, duration: 200, delay: i * 12, ease: 'Back.out' },
        { ...hover, scale: size * 0.4, rotation: 3, duration: 520, delay: 160, ease: 'Cubic.in' },
      ],
      onComplete: () => star.setVisible(false),
    })
  }
  await rest(s, 280)

  sfx('castArcane')
  s.tweens.add({ targets: act, y: -40, duration: 880, ease: 'Cubic.out' })
  s.tweens.add({ targets: halo, y: hover.y, duration: 880, ease: 'Cubic.out' })
  s.tweens.add({ targets: shadow, alpha: 1, duration: 700, delay: 180 })
  await rest(s, 1000)

  foe.pose({ eyes: { scaleY: 1 } }, 130, 'Back.out')
  s.tweens.add({ targets: halo, scale: 13, alpha: 1, duration: 260, ease: 'Quad.out' })
  await rest(s, 260)
  s.tweens.add({ targets: act, scaleX: 0.92, scaleY: 1.06, y: -56, duration: 110, ease: 'Quad.out' })
  await rest(s, 110)

  dawn()
  sfx('hitArcane')
  foe.relax(380, 0, 'Back.out')
  s.tweens.chain({ targets: act, tweens: [{ y: 0, scaleX: 1.13, scaleY: 0.95, duration: 150, ease: 'Quad.out' }, { scaleX: 1, scaleY: 1, duration: 330, ease: 'Sine.inOut' }] })
  wave(s, foe)
  await rest(s, 420)
}

/** Her light rolls over the meadow. Grass flies up, the bushes bend and the mage has to hold his ground. */
function wave(s: BattleScene, { x, center }: Character) {
  const { hero } = s
  s.flashColor(0xdcc4ff, 0.42, 380)
  s.cameras.main.shake(220, 0.003)
  s.ring(center, 0xffffff, 4.2, 520)
  const light = s.add.image(x, GROUND, 'ring').setTint(0xf3e6ff).setScale(0.3, 0.07)
  s.children.moveBelow(light, hero.shadow)
  s.tweens.add({ targets: light, scaleX: 6.4, scaleY: 1.3, duration: 620, ease: 'Quad.out' })
  s.tweens.add({ targets: light, alpha: 0, duration: 260, delay: 360, onComplete: () => light.destroy() })
  s.burst('spark', center, 26, { tint: STARLIGHT, speed: { min: 220, max: 620 }, scale: { start: 0.75, end: 0 }, lifespan: 750 })
  for (const angle of [{ min: 176, max: 200 }, { min: -20, max: 4 }]) {
    s.burst('petal', { x, y: GROUND }, 24, { angle, tint: [0x7cff55, 0x9cff5c, 0x5fe84a], x: { min: -90, max: 90 }, y: { min: -14, max: 12 }, speed: { min: 200, max: 1000 }, gravityY: 260, rotate: { start: 0, end: 540 }, scale: { start: 0.85, end: 0.35 }, lifespan: 850 })
  }
  for (const image of s.children.list) {
    if (!(image instanceof Phaser.GameObjects.Image) || !image.texture.key.startsWith('scenery.bush')) continue
    s.tweens.chain({ targets: image, tweens: [{ rotation: image.x < x ? -0.07 : 0.07, duration: 170, delay: 60, ease: 'Quad.out' }, { rotation: 0, duration: 700, ease: 'Elastic.out' }] })
  }
  s.tweens.chain({ targets: hero.act, tweens: [{ x: -16, rotation: -0.06, duration: 130, delay: 110, ease: 'Quad.out' }, { x: 0, rotation: 0, duration: 380, ease: 'Sine.inOut' }] })
  hero.pose({ cape: 0.16, hatTip: 0.3 }, 150, 'Quad.out', 90)
  s.time.delayedCall(330, () => hero.pose({ cape: 0, hatTip: 0 }, 480, 'Back.out'))
}

/** Where the Queen stands. Her helpers come out of her. */
const QUEEN_X = 890

/** Floats over from the Queen in a bubble, which pops. */
async function popOutOfBubble(s: BattleScene, foe: Character, delay: number) {
  const { act, middle } = foe
  act.setPosition(QUEEN_X - foe.x, -190).setScale(0)
  await rest(s, delay)

  const bubble = s.add.image(QUEEN_X, foe.y - 190, 'bubble').setScale(0.3).setDepth(49)
  s.events.once('sleep', () => bubble.destroy())
  // The jelly grows from its feet, so it has to hang a little higher to stay in the middle of the bubble.
  const flight = { duration: 270, ease: 'Sine.inOut' }
  s.tweens.add({ targets: bubble, x: foe.x, y: foe.y - middle, scale: 2, ...flight })
  s.tweens.add({ targets: act, x: 0, y: -middle * 0.4, scale: 0.6, ...flight })
  await rest(s, 300)

  bubble.destroy()
  s.ring(foe.center, 0xe3d6ff, 1.1, 260)
  s.burst('bubble', foe.center, 9, { speed: { min: 90, max: 260 }, scale: { start: 0.4, end: 0.08 }, lifespan: 420 })
  s.tweens.add({ targets: act, y: 0, scale: 1, duration: 260, ease: 'Back.out' })
  await rest(s, 160)
}

export const jellyfish: Look = { rig: 'jellyfish', scale: 0.238, height: 236, width: 150, middle: 144, remains: BUBBLES, enter: burstOutOfCloud, live: jelly, attack: jump(24) }
export const smallJelly: Look = { rig: 'jellyfish', scale: 0.13, height: 129, width: 90, middle: 79, remains: BUBBLES, enter: popOutOfBubble, live: jelly, attack: jump(24) }
export const queenJelly: Look = { rig: 'queen', scale: 0.223, height: 314, width: 236, middle: 165, remains: BUBBLES, enter: descend, live: queen, attack: jump(30, 'wind') }
