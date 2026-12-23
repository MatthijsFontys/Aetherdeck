import { useState, useSyncExternalStore } from 'react'
import { icons } from '../art/hud'
import { relicArt, roomArt } from '../art/pictures'
import { RELICS } from '../combat/relics'
import type { Deal } from '../deals'
import type { Run } from '../run'
import { sfx } from '../sfx'
import { RoomFrame } from './Room'

/** Two deals. You take one, or you walk away. */
export function Mystery({ run, onMap }: { run: Run; onMap: () => void }) {
  useSyncExternalStore(run.subscribe, () => run.version)
  const [taken, setTaken] = useState<Deal | null>(null)

  return (
    <RoomFrame run={run} onMap={onMap} name="A Strange Meeting" picture="mystery" leave={taken ? 'Continue' : 'Walk away'}>
      <i className="lantern mushroom" style={{ left: 98, top: 482 }} />
      <i className="lantern mushroom" style={{ left: 1191, top: 474 }} />
      <i className="lantern mushroom" style={{ left: 111, top: 602 }} />
      <i className="lantern mushroom" style={{ left: 1149, top: 598 }} />
      <div className={`stranger ${taken ? 'pleased' : ''}`} role="img" aria-label="A fox in a purple cloak, who holds out both paws">
        <img className="tail" src={roomArt('stranger-tail')} alt="" />
        <img src={roomArt('stranger')} alt="" />
      </div>
      {taken ? (
        <div role="status">
          <div className="found taken">
            <h2>{gainOf(taken)} yours!</h2>
            <Gains deal={taken} />
          </div>
          <p className="deal-cost">{costOf(taken)}</p>
        </div>
      ) : (
        <div className="found">
          <h2>Choose a deal, or walk away</h2>
          <div className="relic-picks deals">
            {run.deals.map((deal) => (
              <button
                key={deal.id}
                aria-label={`Choose ${deal.name}`}
                onClick={() => {
                  sfx(deal.relics.length ? 'relic' : 'coin')
                  run.takeDeal(deal)
                  setTaken(deal)
                }}
              >
                <DealText deal={deal} />
              </button>
            ))}
          </div>
        </div>
      )}
    </RoomFrame>
  )
}

function Gains({ deal }: { deal: Deal }) {
  return (
    <div className="gains">
      {deal.relics.map((id) => (
        <img key={id} src={relicArt(RELICS[id].name)} alt="" />
      ))}
      {!!deal.coins && <img src={icons.coin} alt="" />}
    </div>
  )
}

/** The start of "... yours!" */
function gainOf({ relics, coins }: Deal): string {
  if (coins) return `${coins} coins are`
  return `${relics.map((id) => RELICS[id].name).join(' and ')} ${relics.length > 1 ? 'are' : 'is'}`
}

function DealText({ deal }: { deal: Deal }) {
  return (
    <>
      <Gains deal={deal} />
      <strong>{deal.name}</strong>
      {deal.relics.map((id) => (
        <span key={id}>
          <b>{RELICS[id].name}:</b> {RELICS[id].text}
        </span>
      ))}
      {!!deal.coins && (
        <span>
          <b>Get {deal.coins} coins.</b>
        </span>
      )}
      <span className="price-of-deal">{costOf(deal)}</span>
    </>
  )
}

function costOf({ give, bossHealth, wound, maxHealth }: Deal): string {
  if (give) return `You give away your ${RELICS[give].name}.`
  if (bossHealth) return `The boss of this run gets ${bossHealth} more health.`
  if (wound) return `You start your next fight with ${wound} less health.`
  return `You have ${maxHealth} less maximum health for the rest of the run.`
}
