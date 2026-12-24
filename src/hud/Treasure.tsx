import { useState, useSyncExternalStore, type CSSProperties } from 'react'
import { icons } from '../art/hud'
import { relicArt, roomArt } from '../art/pictures'
import { RELICS, type RelicId } from '../combat/relics'
import { TREASURE_COINS, type Run } from '../run'
import { sfx } from '../sfx'
import { RelicChoice } from './Relics'
import { RoomFrame } from './Room'

/** Where the coins that jump out of the chest land, from the middle of the chest. */
const COINS = Array.from({ length: 14 }, (_, i) => ({ x: Math.cos(i * 2.4) * (120 + (i % 4) * 38), rise: 130 + ((i * 53) % 90), delay: (i % 5) * 45 }))

/** Click the chest and choose a relic. A normal one also has coins, the one at the end of the first map has big relics. */
export function Treasure({ run, onMap, onEnding }: { run: Run; onMap: () => void; onEnding: () => void }) {
  useSyncExternalStore(run.subscribe, () => run.version)
  const [isBig] = useState(run.here.kind === 'relic')
  const [taken, setTaken] = useState<RelicId | null>(null)
  const { opened } = run
  const done = opened && !run.relicOffer.length

  const openChest = () => {
    sfx('coin')
    run.openTreasure()
  }

  return (
    <RoomFrame run={run} onMap={onMap} name={isBig ? 'Treasure of the Meadow' : 'Forgotten Treasure'} picture="treasure" leave={done ? 'Continue' : undefined} onLeave={isBig ? onEnding : undefined}>
      <i className="lantern crystal" style={{ left: 134, top: 305 }} />
      <i className="lantern crystal" style={{ left: 1143, top: 305 }} />
      <button className={`chest ${isBig ? 'big' : ''} ${opened ? 'opened' : ''}`} disabled={opened} aria-label="Open the chest" onClick={openChest}>
        <img key={`${opened}`} src={roomArt(opened ? 'chest-open' : 'chest-closed')} alt="" />
      </button>
      {!opened && <p className="hint">Click the chest to open it</p>}
      {opened && !isBig && (
        <>
          {COINS.map(({ x, rise, delay }, i) => (
            <img key={i} className="flying-coin" src={icons.coin} alt="" style={{ '--x': `${x}px`, '--rise': `${-rise}px`, animationDelay: `${delay}ms` } as CSSProperties} />
          ))}
          <p className="loot">
            <img src={icons.coin} alt="Coins" />+{TREASURE_COINS}
          </p>
        </>
      )}
      {opened && !done && (
        <div className="found">
          <RelicChoice
            offer={run.relicOffer}
            onChoose={(id) => {
              run.takeRelic(id)
              setTaken(id)
            }}
          />
        </div>
      )}
      {taken && (
        <div className="found taken" role="status">
          <h2>{RELICS[taken].name} is yours!</h2>
          <img src={relicArt(RELICS[taken].name)} alt="" />
        </div>
      )}
    </RoomFrame>
  )
}
