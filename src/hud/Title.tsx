import { useEffect, useState } from 'react'
import { version } from '../../package.json'
import { icons } from '../art/hud'
import { uri } from '../art/icon'
import { titleArt } from '../art/title'
import { CARDS, STARTER_DECK } from '../combat/cards'
import { sfx } from '../sfx'
import { CardFace } from './Hand'
import { Settings } from './Settings'

const GOLD = uri(titleArt.buttonGold)
const STONE = uri(titleArt.buttonStone)

/** The menu on the title screen. The picture behind it is drawn by TitleScene. */
export function Title({ onPlay }: { onPlay: () => void }) {
  const [open, setOpen] = useState<'cards' | 'settings' | null>(null)
  const close = () => setOpen(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const show = (what: 'cards' | 'settings') => {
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
      <small>Version {version}</small>
      {open === 'cards' && <Compendium onClose={close} />}
      {open === 'settings' && <Settings onClose={close} />}
    </div>
  )
}

function MenuButton({ art, className = '', onClick, children }: { art: string; className?: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button className={className} onClick={onClick}>
      <img src={art} alt="" />
      <span>{children}</span>
    </button>
  )
}

/** Every card in the game, and how many of each are in the deck you start with. */
export function Compendium({ onClose }: { onClose: () => void }) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label="Deck and compendium" onClick={onClose}>
      <div className="modal-panel compendium" onClick={(e) => e.stopPropagation()}>
        <header>
          <img src={icons.deck} alt="" />
          <h2>Deck & Compendium</h2>
          <p>Your starting deck has {STARTER_DECK.length} cards</p>
          <button className="close" onClick={onClose} aria-label="Close" autoFocus>
            ×
          </button>
        </header>
        <div className="pile-cards">
          {Object.values(CARDS).map((def, uid) => (
            <figure key={def.id}>
              <CardFace card={{ uid, def }} className="" />
              <figcaption>{STARTER_DECK.filter((id) => id === def.id).length}× in your deck</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  )
}
