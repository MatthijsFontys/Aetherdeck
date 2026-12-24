import { useEffect, useState, type ReactNode } from 'react'
import { roomArt } from '../art/pictures'
import type { Run } from '../run'
import { sfx } from '../sfx'
import { MapPeek } from './MapScreen'
import { Mystery } from './Mystery'
import { DeckView } from './PileView'
import { Settings } from './Settings'
import { Shop } from './Shop'
import { GOLD, MenuButton, STONE } from './Title'
import { TopBar } from './TopBar'
import { Treasure } from './Treasure'

interface RoomProps {
  run: Run
  onMap: () => void
  /** Out of the last room of the first map. */
  onEnding: () => void
}

/** A stop without a fight, which you walk into. */
export function Room(props: RoomProps) {
  // Which room it is does not change while you are in it, also not when the curtain closes.
  const [kind] = useState(props.run.here.kind)
  if (kind === 'shop') return <Shop {...props} />
  return kind === 'mystery' ? <Mystery {...props} /> : <Treasure {...props} />
}

interface RoomFrameProps extends Omit<RoomProps, 'onEnding'> {
  name: string
  picture: string
  /** Text on the button to leave. Without it you cannot leave yet. */
  leave?: string
  /** Instead of going back to the map. */
  onLeave?: () => void
  children: ReactNode
}

/** What all rooms share: the picture, the name, the bar at the top and the way out. */
export function RoomFrame({ run, onMap, name, picture, leave, onLeave, children }: RoomFrameProps) {
  const [open, setOpen] = useState<'cards' | 'map' | 'settings' | null>(null)
  const close = () => setOpen(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const show = (what: 'cards' | 'map' | 'settings') => {
    sfx('draw')
    setOpen(what)
  }

  return (
    <div className={`room ${picture}`}>
      <img className="backdrop" src={roomArt(picture)} alt="" />
      {children}
      <h1 style={{ backgroundImage: `url("${STONE}")` }}>{name}</h1>
      {/* After the name, so its pop-ups are on top. */}
      <TopBar run={run} onMap={() => show('map')} onCards={() => show('cards')} onSettings={() => show('settings')} />
      {leave && (
        <MenuButton
          art={GOLD}
          className="leave"
          onClick={() => {
            if (onLeave) return onLeave()
            run.leaveRoom()
            onMap()
          }}
        >
          {leave}
        </MenuButton>
      )}
      {open === 'cards' && <DeckView deck={run.deck} onClose={close} />}
      {open === 'map' && <MapPeek run={run} onClose={close} />}
      {open === 'settings' && <Settings onClose={close} />}
    </div>
  )
}
