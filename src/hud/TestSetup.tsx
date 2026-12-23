import { useState } from 'react'
import { enemyPictures } from '../art/enemy-pictures'
import { CARDS, STARTER_DECK, type SpellId } from '../combat/cards'
import { ENCOUNTERS, type Encounter } from '../combat/enemies'
import { sfx } from '../sfx'
import { CardFace } from './Hand'

/** A fight outside a run, to try out cards and enemies. */
export interface TestFight {
  deck: SpellId[]
  encounter: Encounter
}

const MAX_CARDS = 40
const STORE = 'test-fight'

/** The last setup, so it survives a reload. Cards and enemies that no longer exist are left out. */
function lastTestFight(): TestFight {
  try {
    const { deck, encounter } = JSON.parse(localStorage.getItem(STORE)!)
    const cards = (deck as SpellId[]).filter((id) => id in CARDS)
    return { deck: cards.length ? cards : STARTER_DECK, encounter: ENCOUNTERS.find((e) => e.id === encounter) ?? ENCOUNTERS[0] }
  } catch {
    return { deck: STARTER_DECK, encounter: ENCOUNTERS[0] }
  }
}

interface TestSetupProps {
  onFight: (fight: TestFight) => void
  onClose: () => void
}

/** Build any deck and choose who to fight. */
export function TestSetup({ onFight, onClose }: TestSetupProps) {
  const [{ deck, encounter }, setFight] = useState(lastTestFight)

  const change = (next: Partial<TestFight>) => {
    sfx('draw')
    const fight = { deck, encounter, ...next }
    setFight(fight)
    localStorage.setItem(STORE, JSON.stringify({ deck: fight.deck, encounter: fight.encounter.id }))
  }
  const count = (id: SpellId) => deck.filter((other) => other === id).length
  const add = (id: SpellId) => deck.length < MAX_CARDS && change({ deck: [...deck, id] })
  const remove = (id: SpellId) => change({ deck: deck.toSpliced(deck.lastIndexOf(id), 1) })
  const all = Object.values(CARDS)

  return (
    <div className="modal test-setup" role="dialog" aria-modal="true" aria-label="Test fight">
      <div className="modal-panel">
        <header>
          <h2>Test fight</h2>
          <p>Click a card to add it. Right-click to take one out.</p>
          <button className="close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <div className="all-cards">
          {all.map((card) => (
            <button
              key={card.id}
              className={`pick ${count(card.id) ? '' : 'unused'}`}
              aria-label={`Add ${card.name}`}
              onClick={() => add(card.id)}
              onContextMenu={(e) => {
                e.preventDefault()
                if (count(card.id)) remove(card.id)
              }}
            >
              <CardFace def={card} />
              {count(card.id) > 0 && <b className="copies">{count(card.id)}×</b>}
            </button>
          ))}
        </div>
        <aside>
          <h3>
            Deck <small className={deck.length === STARTER_DECK.length ? '' : 'odd'}>{deck.length} cards</small>
          </h3>
          <ul>
            {all
              .filter((card) => count(card.id))
              .map((card) => (
                <li key={card.id} className={card.school}>
                  <b>{count(card.id)}</b>
                  <span>{card.name}</span>
                  <button aria-label={`One ${card.name} less`} onClick={() => remove(card.id)}>
                    −
                  </button>
                  <button aria-label={`One ${card.name} more`} onClick={() => add(card.id)}>
                    +
                  </button>
                </li>
              ))}
          </ul>
          <div className="presets">
            <button onClick={() => change({ deck: STARTER_DECK })}>Starting deck</button>
            <button onClick={() => change({ deck: [] })}>Empty</button>
          </div>
        </aside>
        <footer>
          {ENCOUNTERS.map((option) => (
            <button key={option.id} className="foe" aria-pressed={option.id === encounter.id} onClick={() => change({ encounter: option })}>
              <span>
                {option.enemies.map((enemy, i) => (
                  <img key={i} src={enemyPictures[enemy.look]} alt="" />
                ))}
              </span>
              {option.name}
            </button>
          ))}
          <button className="go" disabled={!deck.length} onClick={() => onFight({ deck, encounter })}>
            Fight!
          </button>
        </footer>
      </div>
    </div>
  )
}
