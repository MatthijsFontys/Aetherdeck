import { sfx } from '../../sfx'
import { GROUND, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { flyIn, loop, type Look } from './look'

const SCALE = 0.25
/** One beat of its wings, up or down. */
const BEAT = 105

function live(s: BattleScene, foe: Character) {
  loop(s, foe, 'body', { scaleY: 1.016, duration: 420 })
  // Looks at your purse, first with one eye and then with the other.
  loop(s, foe, 'head', { rotation: { from: 0.05, to: -0.07 }, duration: 110, delay: 600, hold: 700, repeatDelay: 950 })
  loop(s, foe, 'tail', { rotation: { from: 0.04, to: -0.09 }, duration: 130, repeatDelay: 1300 })
  foe.sway('ribbon', -0.12, 0.14, 480)
  foe.sway('pouch', -0.06, 0.06, 540)
  foe.sway('wingL', -0.03, 0.05, 620)
  foe.sway('wingR', 0.03, -0.05, 620)
}

/** Beats its wings this many times. They stay up, until the next pose. */
function fly(foe: Character, beats: number) {
  const beat = { duration: BEAT, yoyo: true, repeat: beats - 1 }
  foe.pose({ wingL: { ...beat, rotation: { from: 1.9, to: 0.7 } }, wingR: { ...beat, rotation: { from: -1.9, to: -0.7 } } }, BEAT)
  foe.pose({ tail: 0.18, legL: 0.3, legR: 0.3, pouch: 0.2 }, 160)
}

async function enter(s: BattleScene, foe: Character, delay: number) {
  fly(foe, Math.ceil((delay + 850) / (2 * BEAT)))
  await flyIn(s, foe, delay)
  foe.relax(220)
}

/** Swoops down on the mage and pecks at his purse. */
async function swoop(s: BattleScene, foe: Character) {
  const reach = s.hero.x + 128 - foe.x
  await s.tween({ targets: foe.act, scaleY: 0.86, scaleX: 1.06, duration: 150, ease: 'Quad.out' })
  sfx('wind')
  fly(foe, 5)
  await s.tween({ targets: foe.act, x: 40, y: -130, scaleX: 1, scaleY: 1, duration: 300, ease: 'Quad.out' })
  foe.pose({ body: 0.08 }, 160)
  s.tweens.add({ targets: foe.act, y: -34, duration: 330, ease: 'Sine.inOut' })
  await s.tween({ targets: foe.act, x: reach, rotation: -0.12, duration: 330, ease: 'Quad.in' })
  foe.pose({ body: -0.2, head: -0.15 }, 60, 'Quad.in')
  await s.pause(60)
  void goHome(s, foe)
}

async function goHome(s: BattleScene, foe: Character) {
  fly(foe, 3)
  foe.pose({ body: 0, head: 0 }, 160)
  s.tweens.add({ targets: foe.act, x: 0, rotation: 0, duration: 560, ease: 'Sine.inOut' })
  s.tweens.chain({
    targets: foe.act,
    tweens: [
      { y: -110, duration: 260, ease: 'Sine.out' },
      { y: 0, duration: 300, ease: 'Sine.in' },
    ],
  })
  await s.pause(560)
  foe.relax(220)
}

/** The coins fly from the mage to the magpie. It keeps one in its beak. */
function loot(s: BattleScene, foe: Character, now: string, before?: string) {
  const taken = Number(now) - Number(before ?? now)
  if (!Number(now)) foe.joints.coin.setVisible(false)
  if (taken <= 0) return
  foe.joints.coin.setVisible(true)
  sfx('coin')
  const { x, y } = s.hero.center
  s.floatText({ x: x + 78, y: y - 70 }, `-${taken} ${taken === 1 ? 'coin' : 'coins'}`, '#ffdf9a', 30)
  for (let i = 0; i < 3; i++) {
    const coin = s.add.image(x + 30, y + 30, 'magpie.coin').setScale(SCALE / 0.5).setDepth(50)
    s.tweens.add({ targets: coin, x: x + 60 + i * 34, duration: 460, delay: i * 40 })
    s.tweens.add({ targets: coin, y: GROUND - 6, duration: 460, delay: i * 40, ease: 'Back.in' })
    s.tweens.add({ targets: coin, alpha: 0, duration: 180, delay: 420 + i * 40, onComplete: () => coin.destroy() })
  }
}

/** Beaten: everything it stole jumps out and flies back to the mage, coin by coin. */
async function giveBack(s: BattleScene, foe: Character, stolen?: string) {
  const count = Number(stolen ?? 0)
  if (!count) return
  const { x, y } = s.hero.center
  const flights = Array.from({ length: count }, async (_, i) => {
    const angle = -Math.PI * (0.12 + (0.76 * (i + 0.5)) / count)
    const coin = s.add.image(foe.center.x, foe.center.y, 'magpie.coin').setScale(SCALE / 0.5).setDepth(50)
    await s.tween({ targets: coin, x: coin.x + Math.cos(angle) * 125, y: coin.y + Math.sin(angle) * 125, rotation: 3, scale: 0.8, duration: 340, ease: 'Cubic.out' })
    await s.pause(130 + i * 60)
    s.tweens.add({ targets: coin, y: y + 20, duration: 400, ease: 'Sine.in' })
    await s.tween({ targets: coin, x: x + 10, rotation: 9, scale: 0.5, duration: 400, ease: 'Quad.in' })
    coin.destroy()
    if (i % 2 === 0) sfx('coin')
    s.burst('spark', { x: x + 10, y: y + 20 }, 3, { tint: 0xffe27a, speed: { min: 60, max: 180 } })
  })
  await Promise.all(flights)
  s.floatText({ x: x + 78, y: y - 70 }, `+${count} ${count === 1 ? 'coin' : 'coins'}`, '#ffdf9a', 38)
}

/** Turns around and flies off with its loot. */
async function flee(s: BattleScene, foe: Character) {
  await s.tween({ targets: foe.act, scaleY: 0.84, scaleX: 1.06, duration: 200, ease: 'Quad.out' })
  sfx('wind')
  fly(foe, 6)
  s.tweens.add({ targets: foe.act, scaleX: -1, scaleY: 1, duration: 160, ease: 'Sine.inOut' })
  s.tweens.add({ targets: foe.shadow, alpha: 0, duration: 500 })
  await s.tween({ targets: foe.act, y: -90, duration: 300, ease: 'Quad.out' })
  await s.tween({ targets: foe.act, x: 560, y: -430, rotation: -0.2, duration: 760, ease: 'Quad.in' })
  foe.show(false)
}

export const magpie: Look = {
  rig: 'magpie', scale: SCALE, height: 190, width: 190, middle: 77,
  remains: { texture: 'petal', tint: [0x3f63b8, 0x38d6d0, 0xffffff] },
  enter,
  live,
  attack: swoop,
  special: flee,
  beaten: giveBack,
  state: { of: ({ stolen }) => `${stolen}`, show: loot },
}
