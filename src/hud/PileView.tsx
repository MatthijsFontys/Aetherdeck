import { icons } from '../art/hud'
import type { Card, Combat } from '../combat/combat'
import { CardFace } from './Hand'

export type PileKind = 'deck' | 'discard'

/** Full-screen list of the cards in a pile. */
export function PileView({ combat, kind, onClose }: { combat: Combat; kind: PileKind; onClose: () => void }) {
  const isDeck = kind === 'deck'
  // Sorted, so looking through the draw pile does not give away which card comes next.
  const cards = isDeck ? [...combat.drawPile].sort(byCostAndName) : [...combat.discardPile].reverse()
  const title = isDeck ? 'Draw pile' : 'Graveyard'
  const note = isDeck ? 'Sorted by cost, not in draw order' : 'Latest card first. Shuffled into the draw pile when that runs out'

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <header>
          <img src={icons[kind]} alt="" />
          <h2>
            {title} <small>{cards.length}</small>
          </h2>
          <p>{note}</p>
          <button className="close" onClick={onClose} aria-label="Close" autoFocus>
            ×
          </button>
        </header>
        {cards.length ? (
          <div className="pile-cards">
            {cards.map((card) => (
              <CardFace key={card.uid} card={card} className="" />
            ))}
          </div>
        ) : (
          <p className="none">{isDeck ? 'No cards left. The graveyard gets shuffled in on your next draw.' : 'Nothing here yet. Cards you play or discard end up here.'}</p>
        )}
      </div>
    </div>
  )
}

const byCostAndName = (a: Card, b: Card) => a.def.cost - b.def.cost || a.def.name.localeCompare(b.def.name)
