import { sfx } from '../../sfx'
import { GROUND, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { RIGS } from '../textures'
import { loop, type Look } from './look'

const EARTH = [0xb87a4d, 0x8a5538, 0xdba46b]

function live(s: BattleScene, foe: Character) {
  loop(s, foe, 'body', { scaleY: 1.018, duration: 620 })
  foe.sway('armL', -0.05, 0.06, 560)
  foe.sway('armR', 0.04, -0.04, 620)
  foe.sway('scarf', -0.03, 0.03, 480)
  loop(s, foe, 'head', { rotation: { from: 0.03, to: -0.035 }, duration: 280, delay: 700, hold: 800, repeatDelay: 1500 })
  // It smells more than it sees.
  for (const nose of ['nose', 'mound.nose']) loop(s, foe, nose, { scale: 1.1, rotation: 0.08, duration: 75, repeatDelay: 620 })
  for (const grass of ['grassL', 'grassR', 'mound.grassTop', 'mound.grassL']) foe.sway(grass, -0.07, 0.07, 1100)
  // In its burrow it drums with its claws, and blinks.
  loop(s, foe, 'mound.clawsL', { y: '-=5', duration: 80, repeatDelay: 900 })
  loop(s, foe, 'mound.clawsR', { y: '-=5', duration: 80, delay: 130, repeatDelay: 900 })
  loop(s, foe, 'mound.eyes', { scaleY: 0.08, duration: 70, repeatDelay: 2600 })
}

/** The mole and its mound are one rig, and you see one of the two. */
function swap(foe: Character, now: string) {
  foe.state = now
  for (const { name, parent } of RIGS.mole.parts) if (!parent) foe.joints[name].setVisible(name.startsWith('mound.') === (now === 'under'))
}

function dirt(s: BattleScene, foe: Character, count: number) {
  s.burst('shard', { x: foe.center.x, y: GROUND - 14 }, count, { tint: EARTH, x: { min: -46, max: 46 }, angle: { min: 215, max: 325 }, speed: { min: 90, max: 330 }, gravityY: 900, rotate: { start: 0, end: 260 }, scale: { start: 0.26, end: 0.1 }, lifespan: 620 })
}

/** Sinks into its hole, which closes above it. */
async function dig(s: BattleScene, foe: Character, ms = 260) {
  foe.pose({ body: { scaleX: 0.45, scaleY: 0.12 } }, ms, 'Quad.in')
  dirt(s, foe, 8)
  await s.pause(ms)
  dirt(s, foe, 12)
  swap(foe, 'under')
}

function comeUp(s: BattleScene, foe: Character, ms: number) {
  swap(foe, 'up')
  foe.limbs.body.setScale(0.45, 0.12)
  foe.pose({ body: { scaleX: 1, scaleY: 1 } }, ms, 'Back.out')
  dirt(s, foe, 14)
}

/** Tunnels in from the side, and only then shows itself. */
async function enter(s: BattleScene, foe: Character, delay: number) {
  swap(foe, 'under')
  foe.act.x = 480
  await s.pause(delay)
  const trail = s.time.addEvent({ delay: 55, loop: true, callback: () => dirt(s, foe, 3) })
  await s.tween({ targets: foe.act, x: 0, duration: 800, ease: 'Quad.out' })
  trail.remove()
  await s.pause(220)
  comeUp(s, foe, 260)
  await s.pause(260)
}

/** Digs its way to the mage and comes up right in front of him. */
async function ambush(s: BattleScene, foe: Character) {
  if (foe.state !== 'under') await dig(s, foe, 200)
  sfx('wind')
  const trail = s.time.addEvent({ delay: 55, loop: true, callback: () => dirt(s, foe, 3) })
  await s.tween({ targets: foe.act, x: s.hero.x + 150 - foe.x, duration: 380, ease: 'Sine.in' })
  comeUp(s, foe, 150)
  foe.pose({ armL: 0.55, armR: -0.2 }, 90, 'Quad.out')
  await s.pause(120)
  sfx('slash')
  foe.pose({ armL: -0.3, head: -0.08 }, 80, 'Quad.in')
  await s.pause(70)

  void goHome(s, foe).finally(() => trail.remove())
}

async function goHome(s: BattleScene, foe: Character) {
  await s.pause(140)
  foe.relax(120)
  await dig(s, foe, 120)
  s.tweens.add({ targets: foe.act, x: 0, duration: 280, ease: 'Sine.inOut' })
  await s.pause(300)
  comeUp(s, foe, 260)
}

export const mole: Look = {
  rig: 'mole', scale: 0.262, height: 150, width: 160, middle: 79,
  remains: { texture: 'shard', tint: EARTH },
  enter,
  live,
  attack: ambush,
  special: (s, foe) => dig(s, foe),
  state: { of: ({ under }) => (under ? 'under' : 'up'), show: (_, foe, now) => swap(foe, now) },
}
