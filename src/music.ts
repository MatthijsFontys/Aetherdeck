import { ZZFX } from 'zzfx'
import { storedVolume } from './volume'

/** Loudness at 100%. Kept low, so the music stays behind the sound effects. */
const LOUDEST = 0.36

const context = ZZFX.audioContext
const volume = context.createGain()
volume.gain.value = 0
volume.connect(context.destination)

const stored = storedVolume('music-volume', 0.25)
let current: AudioBufferSourceNode | undefined

export const getMusicVolume = stored.get

export function setMusicVolume(value: number) {
  stored.set(value)
  fade(0.1)
}

/** Loops a track. It is heard from the first click or key press, because browsers block sound until then. */
export async function playMusic(url: string) {
  try {
    const file = await fetch(url)
    // An <audio> element leaves a short gap when it loops; a decoded buffer does not.
    const buffer = await context.decodeAudioData(await file.arrayBuffer())
    current?.stop()
    current = new AudioBufferSourceNode(context, { buffer, loop: true })
    current.connect(volume)
    current.start()
    fade(0.6)
  } catch (error) {
    console.warn('The music could not be played', error) // the game is fine without it
  }
}

function fade(seconds: number) {
  volume.gain.setTargetAtTime(stored.get() * LOUDEST, context.currentTime, seconds / 3)
}

// No music from a tab that nobody is looking at.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) void context.suspend()
  else if (navigator.userActivation.hasBeenActive) void context.resume()
})
