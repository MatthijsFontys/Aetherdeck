import { useState } from 'react'
import { enemyPictures } from '../art/enemy-pictures'
import { relicArt } from '../art/pictures'
import { CARDS, STARTER_DECK, type SpellId } from '../combat/cards'
import { ENCOUNTERS, type Encounter } from '../combat/enemies'
import { RELICS, type RelicId } from '../combat/relics'
import { masteriesToPlay, startingDeck } from '../masteries'
import { sfx } from '../sfx'
import { CardFace } from './Hand'

/** A fight outside a run, to try out cards, relics and enemies. */
export interface TestFight {
  deck: SpellId[]
  relics: RelicId[]
  encounter: Encounter
}

const MAX_CARDS = 40
const STORE = 'test-fight'

/** The last setup, so it survives a reload. Cards, relics and enemies that no longer exist are left out. */
function lastTestFight(): TestFight {
  try {
    const { deck, relics = [], encounter } = JSON.parse(localStorage.getItem(STORE)!)
    const cards = (deck as SpellId[]).filter((id) => id in CARDS)
    return { deck: cards.length ? cards : startingDeck(masteriesToPlay()), relics: (relics as RelicId[]).filter((id) => id in RELICS), encounter: ENCOUNTERS.find((e) => e.id === encounter) ?? ENCOUNTERS[0] }
  } catch {
    return { deck: startingDeck(masteriesToPlay()), relics: [], encounter: ENCOUNTERS[0] }
  }
}

interface TestSetupProps {
  onFight: (fight: TestFight) => void
  onClose: () => void
}

/** Build any deck and choose who to fight. */
export function TestSetup({ onFight, onClose }: TestSetupProps) {
  const [{ deck, relics, encounter }, setFight] = useState(lastTestFight)
  const masteries = masteriesToPlay()

  const change = (next: Partial<TestFight>) => {
    sfx('draw')
    const fight = { deck, relics, encounter, ...next }
    setFight(fight)
    localStorage.setItem(STORE, JSON.stringify({ ...fight, encounter: fight.encounter.id }))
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
          <p>
            Click a card to add it. Right-click to take one out.
            <br />
            {masteries.length ? `With your masteries: ${masteries.join(', ')}.` : 'You have no masteries now. Choose them on the title screen.'}
          </p>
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
            <button onClick={() => change({ deck: startingDeck(masteries) })}>Starting deck</button>
            <button onClick={() => change({ deck: [] })}>Empty</button>
          </div>
          <h3>Relics</h3>
          <div className="relic-toggles">
            {Object.values(RELICS).map(({ id, name, text }) => {
              const on = relics.includes(id)
              return (
                <button key={id} aria-label={name} aria-pressed={on} data-tip={`${name}: ${text}`} onClick={() => change({ relics: on ? relics.filter((other) => other !== id) : [...relics, id] })}>
                  <img src={relicArt(name)} alt="" />
                </button>
              )
            })}
          </div>
        </aside>
        <footer>
          <div className="foes">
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
          </div>
          <button className="go" disabled={!deck.length} onClick={() => onFight({ deck, relics, encounter })}>
            Fight!
          </button>
        </footer>
      </div>
    </div>
  )
}
