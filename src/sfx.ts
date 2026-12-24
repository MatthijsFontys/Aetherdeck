import { zzfx, ZZFX } from 'zzfx'
import { storedVolume } from './volume'

// ZzFX: volume, randomness, frequency, attack, sustain, release, shape, shapeCurve, slide,
// deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay,
// sustainVolume, decay, tremolo. Design sounds at https://killedbyapixel.github.io/ZzFX/
const _ = undefined
const SOUNDS = {
  draw: [0.35, 0.1, 900, _, 0.01, 0.03, 4, 2, -30, _, _, _, _, 2],
  shuffle: [0.3, 0.15, 620, _, 0.01, 0.04, 4, 2, -18, _, _, _, _, 3],
  hover: [0.15, 0.05, 700, _, 0.01, 0.02, 1, 1.5],
  nope: [0.6, 0, 160, _, 0.04, 0.1, 2, 0.6, -2],
  turn: [0.6, 0, 520, 0.01, 0.08, 0.2, 1, 1.4, _, _, 260, 0.07],
  castFire: [0.7, 0.1, 180, 0.04, 0.12, 0.2, 4, 1.5, 3, _, _, _, _, 2],
  hitFire: [1.2, 0.1, 90, 0.01, 0.08, 0.35, 4, 2, -1, _, _, _, _, 6],
  shield: [0.8, 0.02, 340, 0.03, 0.12, 0.35, 0, 1, 4, _, 170, 0.08, _, _, _, _, 0.05],
  hitLightning: [1.1, 0.1, 500, 0, 0.06, 0.4, 3, 2.5, -8, _, _, _, 0.03, 8],
  castArcane: [0.7, 0.05, 220, 0.12, 0.2, 0.2, 1, 1, 8, _, _, _, 0.05, _, 4],
  hitArcane: [1.1, 0.05, 420, 0.01, 0.12, 0.45, 1, 1.8, -5, _, -120, 0.08, _, 1, 6],
  boom: [1.4, 0.05, 60, 0.02, 0.18, 0.6, 4, 2.4, -0.4, _, _, _, _, 8, _, 0.2],
  thud: [0.8, 0, 62, 0.005, 0.03, 0.24, 0, 1.4, -0.6],
  wind: [0.6, 0.1, 300, 0.1, 0.12, 0.25, 4, 0.6, 6, _, _, _, _, 9],
  spark: [0.7, 0.15, 900, _, 0.02, 0.12, 3, 2, -14, _, _, _, 0.02, 4],
  shatter: [0.9, 0.1, 1300, _, 0.03, 0.3, 1, 2.6, -6, _, 300, 0.04, _, 3, _, _, 0.04],
  heal: [0.6, 0.02, 520, 0.04, 0.14, 0.3, 0, 1, 2, _, 260, 0.09, _, _, _, _, 0.08],
  dark: [0.8, 0.05, 110, 0.08, 0.18, 0.3, 2, 1.2, -1, _, _, _, 0.07, _, 8],
  slash: [0.8, 0.1, 700, _, 0.03, 0.12, 4, 1.6, -18, _, _, _, _, 5],
  boing: [0.7, 0.1, 240, 0.02, 0.06, 0.12, 0, 1, 10],
  coin: [0.5, 0.02, 1150, _, 0.03, 0.22, 1, 1.8, _, _, 560, 0.05, _, _, _, _, 0.04],
  relic: [0.45, 0.02, 780, 0.01, 0.05, 0.3, 0, 1.2, _, _, 390, 0.05, _, _, _, _, 0.06],
  hurt: [1, 0.1, 150, _, 0.05, 0.18, 2, 1.8, -3, _, _, _, _, 2],
  blocked: [0.9, 0.05, 620, _, 0.03, 0.2, 1, 2.5, -2, _, 200, 0.03],
  burn: [0.6, 0.15, 120, 0.02, 0.06, 0.2, 4, 1.5, _, _, _, _, _, 4],
  puff: [0.8, 0.05, 160, 0.08, 0.2, 0.2, 0, 1, 5, _, _, _, 0.08],
  pop: [1.1, 0.05, 500, 0.01, 0.05, 0.25, 0, 2, 14, _, _, _, _, 0.5],
  win: [0.9, 0, 523, 0.02, 0.35, 0.5, 1, 1.4, _, _, 262, 0.12, 0.24],
  lose: [0.9, 0, 220, 0.05, 0.3, 0.6, 1, 1.2, -1, _, -60, 0.2],
} satisfies Record<string, (number | undefined)[]>

export type SfxName = keyof typeof SOUNDS

/** Loudness at 100%. */
const LOUDEST = 0.6

const stored = storedVolume('sfx-volume', 0.5)
ZZFX.volume = stored.get() * LOUDEST

const context = ZZFX.audioContext
const volume = new GainNode(context, { gain: stored.get() })
volume.connect(context.destination)

/** Real recordings, by the name of the sound. Where there is no file, you hear the ZzFX one. */
const recordings = new Map<string, AudioBuffer>()
for (const [path, url] of Object.entries(import.meta.glob<string>('./audio/sfx/*.mp3', { eager: true, import: 'default' }))) {
  fetch(url)
    .then((file) => file.arrayBuffer())
    .then((data) => context.decodeAudioData(data))
    .then((buffer) => recordings.set(path.match(/(\w+)\.mp3$/)![1], buffer))
    .catch((error) => console.warn('A sound could not be loaded', path, error))
}

export const getSfxVolume = stored.get

export function setSfxVolume(value: number) {
  stored.set(value)
  ZZFX.volume = value * LOUDEST
  volume.gain.value = value
}

export function sfx(name: SfxName) {
  // Browsers keep audio off until the first click or key press.
  if (!stored.get() || context.state !== 'running') return
  const buffer = recordings.get(name)
  if (!buffer) return void zzfx(...SOUNDS[name])
  // Never exactly the same twice, or it gets tiring.
  const source = new AudioBufferSourceNode(context, { buffer, playbackRate: 0.96 + Math.random() * 0.08 })
  source.connect(volume)
  source.start()
}

const unlock = () => void context.resume()
window.addEventListener('pointerdown', unlock)
window.addEventListener('keydown', unlock)
