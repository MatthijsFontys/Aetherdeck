import { useSyncExternalStore } from 'react'
import { icons } from '../art/hud'
import { portrait } from '../art/portrait'
import { STARTER_DECK } from '../combat/cards'
import type { Run } from '../run'

interface TopBarProps {
  run: Run
  /** Left out on the map itself. */
  onMap?: () => void
  /** Only on the map. In a fight you have the piles. */
  onCards?: () => void
  onSettings: () => void
}

export function TopBar({ run, onMap, onCards, onSettings }: TopBarProps) {
  useSyncExternalStore(run.subscribe, () => run.version)
  return (
    <header className="topbar">
      {onCards && (
        <div className="portrait">
          <img src={portrait} alt="Mage" />
        </div>
      )}
      {onMap && <Progress run={run} onMap={onMap} />}
      <div className="coins" data-tip="Coins: earned by winning fights" aria-label={`${run.coins} coins`}>
        <img src={icons.coin} alt="" />
        <span key={run.coins}>{run.coins}</span>
      </div>
      {onCards && (
        <button className="card-count" data-tip="Look at your cards" onClick={onCards}>
          <img src={icons.deck} alt="" />
          {STARTER_DECK.length} cards
        </button>
      )}
      <button className="gear" onClick={onSettings} aria-label="Settings">
        <img src={icons.gear} alt="" />
      </button>
    </header>
  )
}

function Progress({ run, onMap }: { run: Run; onMap: () => void }) {
  const label = `${run.place}: stop ${run.here.row} of ${run.length}. Open the map`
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
