import { createContext, useContext, useRef, useState, type CSSProperties } from 'react'
import { icons } from '../art/hud'
import { getMusicVolume, setMusicVolume } from '../music'
import { getSfxVolume, setSfxVolume, sfx } from '../sfx'

/** Ways to stop with the current run. Null on the title screen. */
export const LeaveRun = createContext<{ onNewRun: () => void; onTitle: () => void } | null>(null)

/** `wait` is for moments when you cannot leave, such as the turn of the enemy. */
export function Settings({ onClose, wait }: { onClose: () => void; wait?: boolean }) {
  const leave = useContext(LeaveRun)
  return (
    <div className="modal settings" role="dialog" aria-modal="true" aria-label="Settings" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <header>
          <img src={icons.gear} alt="" />
          <h2>Settings</h2>
          <button className="close" onClick={onClose} aria-label="Close" autoFocus>
            ×
          </button>
        </header>
        <Volume label="Music" on={icons.musicOn} off={icons.musicOff} get={getMusicVolume} set={setMusicVolume} />
        <Volume label="Sound effects" on={icons.soundOn} off={icons.soundOff} get={getSfxVolume} set={setSfxVolume} onDone={() => sfx('shield')} />
        <p className="keys">
          <span><kbd>1</kbd>–<kbd>9</kbd> Play card</span>
          <span><kbd>Tab</kbd> Switch enemy</span>
          <span><kbd>E</kbd> End turn</span>
        </p>
        {leave && <Leave {...leave} wait={wait} onClose={onClose} />}
      </div>
    </div>
  )
}

/** A new run ends this one, and leaving a fight starts it again, so it asks first. */
function Leave({ onNewRun, onTitle, wait, onClose }: { onNewRun: () => void; onTitle: () => void; wait?: boolean; onClose: () => void }) {
  const [choice, setChoice] = useState<'new' | 'title' | null>(null)
  const choose = (next: typeof choice) => {
    sfx('draw')
    setChoice(next)
  }
  if (!choice) {
    return (
      <div className="leave-run">
        <button onClick={() => choose('new')}>New run</button>
        <button onClick={() => choose('title')}>Main menu</button>
      </div>
    )
  }
  return (
    <div className="leave-run" role="alert">
      <p>{wait ? 'One moment, the fight is still busy…' : choice === 'new' ? 'You will lose your progress. Are you sure?' : 'Your run is saved. A fight starts again from the beginning.'}</p>
      <button
        disabled={wait}
        onClick={() => {
          onClose()
          if (choice === 'new') onNewRun()
          else onTitle()
        }}
      >
        {choice === 'new' ? 'Start new run' : 'To main menu'}
      </button>
      <button className="stay" onClick={() => choose(null)}>
        Keep playing
      </button>
    </div>
  )
}

interface VolumeProps {
  label: string
  on: string
  off: string
  get: () => number
  set: (volume: number) => void
  /** After the slider is let go, for example to play a sample. */
  onDone?: () => void
}

function Volume({ label, on, off, get, set, onDone }: VolumeProps) {
  const [volume, setVolume] = useState(get)
  const beforeMute = useRef(volume || 0.5)
  const change = (value: number) => {
    if (value > 0) beforeMute.current = value
    set(value)
    setVolume(value)
  }
  const percent = Math.round(volume * 100)

  return (
    <div className="volume">
      <button
        className="mute"
        aria-label={volume ? `Mute ${label.toLowerCase()}` : `Unmute ${label.toLowerCase()}`}
        onClick={() => {
          change(volume ? 0 : beforeMute.current)
          onDone?.()
        }}
      >
        <img src={volume ? on : off} alt="" />
      </button>
      <label>
        {label}
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={percent}
          style={{ '--filled': `${percent}%` } as CSSProperties}
          onChange={(e) => change(Number(e.target.value) / 100)}
          onPointerUp={onDone}
          onKeyUp={(e) => e.key.startsWith('Arrow') && onDone?.()}
        />
      </label>
      <output>{percent}%</output>
    </div>
  )
}
