import { useEffect, useState } from 'react'
import { version } from '../../package.json'
import { icons } from '../art/hud'
import { uri } from '../art/icon'
import { titleArt } from '../art/title'
import { CARDS, STARTER_DECK, type CardDef } from '../combat/cards'
import { sfx } from '../sfx'
import { Masteries } from './Masteries'
import { CardPanel } from './PileView'
import { Settings } from './Settings'

export const GOLD = uri(titleArt.buttonGold)
export const STONE = uri(titleArt.buttonStone)

/** The menu on the title screen. The picture behind it is drawn by TitleScene. */
export function Title({ onPlay, onTest }: { onPlay: () => void; onTest?: () => void }) {
  const [open, setOpen] = useState<'cards' | 'settings' | 'masteries' | null>(null)
  const close = () => setOpen(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const show = (what: 'cards' | 'settings' | 'masteries') => {
    sfx('draw')
    setOpen(what)
  }

  return (
    <div className="title">
      <h1 className="hidden">Aetherdeck</h1>
      <nav>
        <MenuButton art={GOLD} className="play" onClick={onPlay}>
          Play
        </MenuButton>
        <MenuButton art={STONE} onClick={() => show('cards')}>
          Deck & Compendium
        </MenuButton>
        <MenuButton art={STONE} onClick={() => show('settings')}>
          Settings
        </MenuButton>
      </nav>
      {onTest && (
        <MenuButton art={STONE} className="test" onClick={onTest}>
          Test fight
        </MenuButton>
      )}
      {/* Not for players yet: the masteries do nothing in the game. */}
      {import.meta.env.DEV && (
        <MenuButton art={STONE} className="test try-masteries" onClick={() => show('masteries')}>
          Masteries
        </MenuButton>
      )}
      <small>Version {version}</small>
      {open === 'cards' && <Compendium onClose={close} />}
      {open === 'settings' && <Settings onClose={close} />}
      {open === 'masteries' && <Masteries onClose={close} />}
    </div>
  )
}

export function MenuButton({ art, className = '', onClick, children }: { art: string; className?: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button className={className} onClick={onClick}>
      <img src={art} alt="" />
      <span>{children}</span>
    </button>
  )
}

/** Every card in the game. */
function Compendium({ onClose }: { onClose: () => void }) {
  const caption = ({ id }: CardDef) => {
    const copies = STARTER_DECK.filter((other) => other === id).length
    return copies ? `${copies}× at the start` : 'Win it in a fight'
  }
  return <CardPanel title="Deck & Compendium" icon={icons.deck} note={`You start every run with ${STARTER_DECK.length} of them`} cards={Object.values(CARDS)} caption={caption} onClose={onClose} />
}
