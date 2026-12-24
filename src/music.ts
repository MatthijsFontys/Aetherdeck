import { ZZFX } from 'zzfx'
import boss from './audio/music/boss.ogg'
import ending from './audio/music/ending.ogg'
import meadow from './audio/music/fairy-adventure.ogg'
import fight from './audio/music/fight.ogg'
import shop from './audio/music/shop.ogg'
import { storedVolume } from './volume'

/** `from` is where the song goes on after its end, in seconds, so you hear an intro only once. */
const SONGS = {
  meadow: { url: meadow, from: 0 },
  fight: { url: fight, from: 0 },
  boss: { url: boss, from: 13.24 },
  ending: { url: ending, from: 15 },
  shop: { url: shop, from: 0.12 },
}
export type SongName = keyof typeof SONGS

/** Loudness at 100%. Kept low, so the music stays behind the sound effects. */
const LOUDEST = 0.36

const context = ZZFX.audioContext
const volume = context.createGain()
volume.gain.value = 0
volume.connect(context.destination)

const stored = storedVolume('music-volume', 0.25)
let stopCurrent: (() => void) | undefined

export const getMusicVolume = stored.get

export function setMusicVolume(value: number) {
  stored.set(value)
  fade(0.1)
}

interface Song {
  buffer: AudioBuffer
  /** Where it was when another song took over. */
  position: number
}
const songs = new Map<SongName, Promise<Song>>()
let wanted: SongName | null = null

/** Loads a song without playing it. */
export function loadSong(name: SongName) {
  const known = songs.get(name)
  if (known) return known
  const song = fetch(SONGS[name].url)
    .then((file) => file.arrayBuffer())
    // An <audio> element leaves a short gap when it loops; a decoded buffer does not.
    .then((data) => context.decodeAudioData(data))
    .then((buffer) => ({ buffer, position: 0 }))
  songs.set(name, song)
  song.catch(() => songs.delete(name)) // so it can be tried again
  return song
}

/** Loops a song, and fades out the one before. A song you heard before goes on where it stopped.
 *  Null is silence. It is heard from the first click or key press, because browsers block sound until then. */
export async function playMusic(name: SongName | null) {
  if (name === wanted) return
  wanted = name
  if (!name) return silence()
  try {
    const song = await loadSong(name)
    if (name !== wanted) return // another one took over while it was loading
    silence()
    const { from } = SONGS[name]
    const { duration } = song.buffer
    const source = new AudioBufferSourceNode(context, { buffer: song.buffer, loop: true, loopStart: from, loopEnd: duration })
    const own = new GainNode(context, { gain: 0 })
    source.connect(own).connect(volume)
    const started = context.currentTime
    source.start(0, song.position)
    own.gain.setTargetAtTime(1, started, 0.12)
    stopCurrent = () => {
      const position = song.position + context.currentTime - started
      song.position = position < duration ? position : from + ((position - from) % (duration - from))
      own.gain.cancelScheduledValues(context.currentTime)
      own.gain.setTargetAtTime(0, context.currentTime, 0.25)
      source.stop(context.currentTime + 1.5)
    }
    fade(0.6)
  } catch (error) {
    if (name === wanted) wanted = null
    console.warn('The music could not be played', error) // the game is fine without it
  }
}

function silence() {
  stopCurrent?.()
  stopCurrent = undefined
}

function fade(seconds: number) {
  volume.gain.setTargetAtTime(stored.get() * LOUDEST, context.currentTime, seconds / 3)
}

// No music from a tab that nobody is looking at.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) void context.suspend()
  else if (navigator.userActivation.hasBeenActive) void context.resume()
})
