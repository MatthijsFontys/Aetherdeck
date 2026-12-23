import { sfx } from '../sfx'
import type { BattleScene } from './BattleScene'
import type { Character } from './Character'

/** How an enemy looks and moves. What it does in a fight is in combat/enemies.ts. */
export interface Look {
  rig: string
  scale: number
  /** In stage units, from the ground to the top. The health bar floats above it. */
  height: number
  width: number
  /** Middle of the body, measured up from the ground. */
  middle: number
  /** What is left when it is beaten. */
  remains: { texture: string; tint?: number[] }
  /** Starts the movements that never stop. */
  live: (s: BattleScene, foe: Character) => void
  /** Ends when the blow lands. */
  attack: (s: BattleScene, foe: Character) => Promise<void>
}

const BUBBLES = { texture: 'bubble' }

const loop = (s: BattleScene, foe: Character, part: string, props: object) =>
  s.tweens.add({ targets: foe.joints[part], ease: 'Sine.inOut', yoyo: true, repeat: -1, ...props })

/** Up and down in the air, while the shadow gets smaller and bigger. */
function float(s: BattleScene, foe: Character, height: number, duration: number) {
  const { idle, shadow } = foe
  s.tweens.add({ targets: idle, y: -height, duration, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
  s.tweens.add({ targets: shadow, scaleX: shadow.scaleX * 0.86, scaleY: shadow.scaleY * 0.86, duration, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
}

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

function mushroom(s: BattleScene, foe: Character) {
  // Every mushroom keeps its own time, so a group never moves as one.
  const pace = 0.85 + Math.random() * 0.4
  s.tweens.add({ targets: foe.idle, scaleX: 1.025, scaleY: 0.965, duration: 700 * pace, ease: 'Sine.inOut', yoyo: true, repeat: -1 })
  foe.sway('cap', -0.045, 0.055, 1500 * pace)
  foe.sway('armL', -0.12, 0.16, 900 * pace)
  foe.sway('armR', 0.14, -0.12, 1050 * pace)
}

function golem(s: BattleScene, foe: Character) {
  loop(s, foe, 'body', { scaleY: 1.012, y: '-=6', duration: 2100 })
  loop(s, foe, 'rune', { alpha: 0.45, duration: 1500 })
  foe.sway('head', -0.03, 0.035, 2900)
  foe.sway('armL', -0.03, 0.045, 2300)
  foe.sway('armR', 0.035, -0.03, 2500)
  foe.sway('grassL', -0.06, 0.08, 1700)
  foe.sway('grassR', -0.08, 0.06, 1900, 300)
  foe.sway('grassHead', -0.07, 0.07, 1500, 150)
}

/** Jumps at the mage and bounces back. */
const jump = (height: number, sound: 'boing' | 'wind' = 'boing') => async (s: BattleScene, foe: Character) => {
  const reach = s.hero.x + 170 - foe.x
  await s.tween({ targets: foe.act, x: 23, scaleX: 1.16, scaleY: 0.82, duration: 230, ease: 'Quad.out' })
  sfx(sound)
  // A higher jump first goes up, so it can come down on the mage.
  if (height > 40) s.tweens.add({ targets: foe.act, y: -height, duration: 130, ease: 'Quad.out', yoyo: true })
  else s.tweens.add({ targets: foe.act, y: { from: 0, to: -height }, duration: 190, ease: 'Quad.in' })
  await s.tween({ targets: foe.act, x: reach, scaleX: 0.88, scaleY: 1.14, rotation: -0.3, duration: height > 40 ? 260 : 190, ease: 'Quad.in' })
  s.tweens.add({ targets: foe.act, x: 0, y: 0, scaleX: 1, scaleY: 1, rotation: 0, duration: 420, ease: 'Back.out' })
}

/** Walks up slowly, lifts its arm and slams the ground. */
async function slam(s: BattleScene, foe: Character) {
  const { armL, fistL } = foe.joints
  s.tweens.killTweensOf(armL) // it sways again after the blow
  s.tweens.add({ targets: armL, rotation: 1.15, duration: 430, ease: 'Quad.out' })
  s.tweens.add({ targets: fistL, rotation: 0.45, duration: 430, ease: 'Quad.out' })
  await s.tween({ targets: foe.act, x: s.hero.x + 265 - foe.x, rotation: 0.07, duration: 460, ease: 'Sine.inOut' })
  s.tweens.add({ targets: armL, rotation: -0.08, duration: 130, ease: 'Quad.in' })
  s.tweens.add({ targets: fistL, rotation: 0, duration: 130, ease: 'Quad.in' })
  await s.tween({ targets: foe.act, x: '-=45', rotation: -0.1, duration: 130, ease: 'Quad.in' })
  sfx('boom')
  s.cameras.main.shake(260, 0.006)
  const at = { x: s.hero.x + 90, y: foe.y - 4 }
  s.burst('shard', at, 10, { tint: [0xb9ad9c, 0x8f8578], angle: { min: 210, max: 330 }, speed: { min: 120, max: 340 }, gravityY: 900, scale: { start: 0.3, end: 0.1 }, lifespan: 700 })
  s.burst('glow', at, 12, { tint: 0xe9dfc4, angle: { min: 180, max: 360 }, speed: { min: 30, max: 130 }, scale: { start: 0.5, end: 1.1 }, alpha: { start: 0.5, end: 0 }, lifespan: 700 })
  s.tweens.add({ targets: armL, rotation: -0.03, duration: 500, delay: 100, ease: 'Sine.inOut', onComplete: () => foe.sway('armL', -0.03, 0.045, 2300) })
  s.tweens.add({ targets: foe.act, x: 0, rotation: 0, duration: 600, delay: 120, ease: 'Sine.inOut' })
}

const mushrooms = (rig: string, colors: number[]): Look => ({
  rig, scale: 0.26, height: 131, width: 124, middle: 66, remains: { texture: 'glow', tint: colors }, live: mushroom, attack: jump(110),
})

export const LOOKS = {
  jellyfish: { rig: 'jellyfish', scale: 0.238, height: 236, width: 150, middle: 144, remains: BUBBLES, live: jelly, attack: jump(24) },
  smallJelly: { rig: 'jellyfish', scale: 0.13, height: 129, width: 90, middle: 79, remains: BUBBLES, live: jelly, attack: jump(24) },
  mushroomRed: mushrooms('mushroomRed', [0xff7a5c, 0xffe0c8]),
  mushroomBlue: mushrooms('mushroomBlue', [0x6fb4ff, 0xe0f0ff]),
  mushroomGold: mushrooms('mushroomGold', [0xffc94a, 0xfff2c4]),
  golem: { rig: 'golem', scale: 0.287, height: 260, width: 240, middle: 130, remains: { texture: 'shard', tint: [0xb9ad9c, 0x8f8578, 0x7fae58] }, live: golem, attack: slam },
  queen: { rig: 'queen', scale: 0.223, height: 314, width: 236, middle: 165, remains: BUBBLES, live: queen, attack: jump(30, 'wind') },
} satisfies Record<string, Look>

export type LookName = keyof typeof LOOKS
