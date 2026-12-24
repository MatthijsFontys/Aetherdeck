import { useEffect, useState, useSyncExternalStore } from 'react'
import { version } from '../../package.json'
import { uri } from '../art/icon'
import { titleArt } from '../art/title'
import { chooseHero, getHero, HERO_IDS, HEROES, onHeroChange, type HeroId } from '../heroes'
import { canTakeMore, savedMasteries } from '../masteries'
import { sfx } from '../sfx'
import { Compendium } from './Compendium'
import { Masteries } from './Masteries'
import { Settings } from './Settings'

export const GOLD = uri(titleArt.buttonGold)
export const STONE = uri(titleArt.buttonStone)

type Window = 'cards' | 'settings' | 'masteries' | 'reminder'

/** The menu on the title screen. The picture behind it is drawn by TitleScene. */
export function Title({ onPlay, onContinue, onTest }: { onPlay: () => void; /** Only when there is a run to go on with. */ onContinue?: () => void; onTest?: () => void }) {
  const [open, setOpen] = useState<Window | null>(null)
  const close = () => setOpen(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const show = (what: Window) => {
    sfx('draw')
    setOpen(what)
  }
  const play = () => (canTakeMore(savedMasteries()) ? show('reminder') : onPlay())

  return (
    <div className="title">
      <h1 className="hidden">Aetherdeck</h1>
      <nav>
        <MenuButton art={GOLD} className="play" onClick={onContinue ?? play}>
          {onContinue ? 'Continue' : 'Play'}
        </MenuButton>
        {onContinue && (
          <MenuButton art={STONE} onClick={play}>
            New run
          </MenuButton>
        )}
        <MenuButton art={STONE} onClick={() => show('masteries')}>
          Masteries
        </MenuButton>
        <MenuButton art={STONE} onClick={() => show('cards')}>
          Deck & Compendium
        </MenuButton>
        <MenuButton art={STONE} onClick={() => show('settings')}>
          Settings
        </MenuButton>
      </nav>
      <HeroChoice />
      {onTest && (
        <MenuButton art={STONE} className="test" onClick={onTest}>
          Test fight
        </MenuButton>
      )}
      <small>Version {version}</small>
      {open === 'cards' && <Compendium onClose={close} />}
      {open === 'settings' && <Settings onClose={close} />}
      {open === 'masteries' && <Masteries onClose={close} />}
      {open === 'reminder' && <Reminder onSpend={() => show('masteries')} onPlay={onPlay} onClose={close} />}
    </div>
  )
}

/** Your masteries stay the same for the whole run, so this is the last moment to choose them. */
function Reminder({ onSpend, onPlay, onClose }: { onSpend: () => void; onPlay: () => void; onClose: () => void }) {
  return (
    <div className="modal reminder" role="dialog" aria-modal="true" aria-label="Unspent mastery points" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <h2>You have unspent mastery points</h2>
        <div className="leave-run">
          <button className="stay" onClick={onSpend} autoFocus>
            Spend points
          </button>
          <button onClick={onPlay}>Play anyway</button>
        </div>
      </div>
    </div>
  )
}

/** Two portraits at the feet of the mage. The one you click takes the place on the ledge. */
function HeroChoice() {
  const chosen = useSyncExternalStore(onHeroChange, getHero)
  const choose = (id: HeroId) => {
    if (id === chosen) return
    sfx('relic')
    chooseHero(id)
  }
  return (
    <div className="hero-choice" role="group" aria-label="Play as">
      {HERO_IDS.map((id) => (
        <button key={id} aria-pressed={id === chosen} aria-label={HEROES[id].name} data-tip={HEROES[id].name} onClick={() => choose(id)}>
          <img src={HEROES[id].portrait} alt="" />
        </button>
      ))}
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
