import { useEffect, useState, useSyncExternalStore } from 'react'
import { version } from '../../package.json'
import { uri } from '../art/icon'
import { titleArt } from '../art/title'
import { chooseHero, getHero, HERO_IDS, HEROES, onHeroChange, type HeroId } from '../heroes'
import { sfx } from '../sfx'
import { Compendium } from './Compendium'
import { Masteries } from './Masteries'
import { Settings } from './Settings'

export const GOLD = uri(titleArt.buttonGold)
export const STONE = uri(titleArt.buttonStone)

/** The menu on the title screen. The picture behind it is drawn by TitleScene. */
export function Title({ onPlay, onContinue, onTest }: { onPlay: () => void; /** Only when there is a run to go on with. */ onContinue?: () => void; onTest?: () => void }) {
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
        <MenuButton art={GOLD} className="play" onClick={onContinue ?? onPlay}>
          {onContinue ? 'Continue' : 'Play'}
        </MenuButton>
        {onContinue && (
          <MenuButton art={STONE} onClick={onPlay}>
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
