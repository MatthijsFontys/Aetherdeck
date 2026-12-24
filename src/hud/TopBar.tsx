import { useSyncExternalStore } from 'react'
import { icons } from '../art/hud'
import type { Combat } from '../combat/combat'
import { coinText } from '../combat/enemies'
import { getHero, HEROES } from '../heroes'
import type { Run } from '../run'
import { MasteryBar, RelicBar } from './Relics'

interface TopBarProps {
  run: Run
  /** Only in a fight. */
  combat?: Combat
  /** Left out on the map itself. */
  onMap?: () => void
  /** Only on the map. In a fight you have the piles. */
  onCards?: () => void
  onSettings: () => void
}

export function TopBar({ run, combat, onMap, onCards, onSettings }: TopBarProps) {
  useSyncExternalStore(run.subscribe, () => run.version)
  return (
    <header className="topbar">
      {onCards && (
        <div className="portrait">
          <img src={HEROES[getHero()].portrait} alt={HEROES[getHero()].name} />
        </div>
      )}
      {onMap && <Progress run={run} onMap={onMap} />}
      <div className="coins" data-tip="Coins: earned by winning fights" aria-label={coinText(run.coins)}>
        <img src={icons.coin} alt="" />
        <span key={run.coins}>{run.coins}</span>
      </div>
      {onCards && (
        <button className="card-count" data-tip="Look at your deck" onClick={onCards}>
          <img src={icons.deck} alt="" />
          {run.deck.length} cards
        </button>
      )}
      <MasteryBar masteries={run.masteries} combat={combat} />
      <RelicBar relics={run.relics} combat={combat} />
      <button className="gear" onClick={onSettings} aria-label="Settings">
        <img src={icons.gear} alt="" />
      </button>
    </header>
  )
}

function Progress({ run, onMap }: { run: Run; onMap: () => void }) {
  const label = `${run.title}, stop ${run.here.row} of ${run.length}. Open the map`
  return (
    <button className="run-map" data-tip={label} aria-label={label} onClick={onMap}>
      <img src={icons.map} alt="" />
      {Array.from({ length: run.length }, (_, i) => {
        const row = i + 1
        const state = row < run.here.row || (row === run.here.row && !run.busy) ? 'done' : row === run.here.row ? 'current' : 'ahead'
        return <i key={row} className={state} />
      })}
    </button>
  )
}
