import { CARDS, type SpellId } from '../combat/cards'
import { CardFace } from './Hand'

/** Your deck keeps the same size, so an old card makes way for a new one. */
export function CardSwap({ card, deck, onReplace, onBack }: { card: SpellId; deck: SpellId[]; onReplace: (old: SpellId) => void; onBack: () => void }) {
  const kinds = [...new Set(deck)].sort((a, b) => CARDS[a].cost - CARDS[b].cost || CARDS[a].name.localeCompare(CARDS[b].name))
  return (
    <div className="panel swap">
      <h2>Which card makes way for {CARDS[card].name}?</h2>
      <div className="swap-row">
        <div className="pick new">
          <CardFace def={CARDS[card]} />
        </div>
        <i aria-hidden="true">→</i>
        <div className="picks deck">
          {kinds.map((id) => (
            <button key={id} className="pick" aria-label={`Replace ${CARDS[id].name}`} onClick={() => onReplace(id)}>
              <CardFace def={CARDS[id]} />
              <b className="copies">{deck.filter((other) => other === id).length}×</b>
            </button>
          ))}
        </div>
      </div>
      <button className="quiet" onClick={onBack}>
        Back
      </button>
    </div>
  )
}
