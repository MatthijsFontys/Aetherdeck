import { sfx } from '../../sfx'
import { GROUND, type BattleScene } from '../BattleScene'
import type { Character } from '../Character'
import { loop, ownPace, type Look } from './look'

function live(s: BattleScene, foe: Character) {
  const pace = ownPace()
  loop(s, foe, 'body', { scaleY: 1.03, scaleX: 0.985, duration: 520 * pace })
  // The throat of a frog goes fast, with a rest in between.
  loop(s, foe, 'throat', { scale: 1.14, duration: 150, repeat: -1, repeatDelay: 620 * pace })
  loop(s, foe, 'head', { rotation: { from: -0.03, to: 0.07 }, duration: 260, delay: 600 * pace, hold: 700, repeatDelay: 1300 * pace })
  foe.sway('armL', -0.07, 0.07, 560 * pace)
  foe.sway('armR', 0.05, -0.05, 610 * pace)
  foe.sway('clothing', -0.03, 0.03, 700 * pace)
  if (foe.joints.cape) foe.sway('cape', -0.06, 0.08, 720 * pace)
}

/** Breathes in, throws its head back and sings. The notes hurt. */
const sing = (tint: number) => async (s: BattleScene, foe: Character) => {
  foe.pose({ throat: { scaleX: 1.25, scaleY: 1.2 }, head: -0.05, armL: -0.1, armR: 0.08 }, 170, 'Quad.out')
  await s.tween({ targets: foe.act, scaleX: 1.07, scaleY: 0.9, duration: 200, ease: 'Quad.out' })
  sfx('boing')
  foe.setFace('sing')
  foe.pose({ throat: { scaleX: 1.45, scaleY: 1.5 }, head: 0.1, armL: 0.14, armR: -0.14, clothing: { y: 26 } }, 130, 'Back.out')
  foe.pose({ sing: { scaleY: { from: 0.9, to: 1.06 }, yoyo: true, repeat: 3 } }, 70)
  s.tweens.add({ targets: foe.act, scaleX: 0.96, scaleY: 1.09, duration: 130, ease: 'Back.out' })
  const mouth = { x: foe.x - 24, y: GROUND - foe.middle * 1.35 }
  s.ring(mouth, tint, 0.5)
  await Promise.all([0, 1, 2].map((i) => note(s, mouth, tint, i)))
  foe.relax(260, 60)
  s.tweens.add({ targets: foe.act, scaleX: 1, scaleY: 1, duration: 260, delay: 60, ease: 'Sine.inOut' })
  s.time.delayedCall(160, () => foe.setFace('calm'))
}

/** One note that dances through the air to the mage. */
async function note(s: BattleScene, from: { x: number; y: number }, tint: number, i: number) {
  const to = { x: s.hero.x + 24, y: s.hero.center.y - 46 + i * 44 }
  const image = s.add.image(from.x, from.y, 'note').setTint(tint).setScale(0.2).setDepth(50)
  s.tweens.add({ targets: image, scale: 0.62, duration: 130 })
  await new Promise<void>((done) => {
    s.tweens.addCounter({
      from: 0, to: 1, duration: 300 + i * 45, ease: 'Sine.in',
      onUpdate: (tween) => {
        const t = tween.getValue() ?? 1
        image.setPosition(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t + Math.sin(t * 11 + i * 2) * 20).setRotation(Math.sin(t * 9 + i) * 0.35)
      },
      onComplete: () => done(),
    })
  })
  image.destroy()
}

const frog = (rig: string, size: { scale: number; height: number; width: number; middle: number }, color: number): Look => ({
  rig, ...size, remains: { texture: 'glow', tint: [color, 0xffffff] }, live, attack: sing(color),
})

export const frogBass = frog('frogBass', { scale: 0.265, height: 129, width: 120, middle: 69 }, 0x4cc3e6)
export const frogTenor = frog('frogTenor', { scale: 0.26, height: 125, width: 118, middle: 68 }, 0xff9a4a)
export const frogSoprano = frog('frogSoprano', { scale: 0.264, height: 100, width: 95, middle: 49 }, 0xe67cf0)
