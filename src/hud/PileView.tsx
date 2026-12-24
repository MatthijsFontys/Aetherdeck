import type { ReactNode } from 'react'
import { icons } from '../art/hud'
import { CARDS, type CardDef, type SpellId } from '../combat/cards'
import type { Combat } from '../combat/combat'
import { CardFace } from './Hand'

export type PileKind = 'deck' | 'discard'

export const byCostAndName = (a: CardDef, b: CardDef) => a.cost - b.cost || a.name.localeCompare(b.name)

/** Full-screen list of the cards in a pile. */
export function PileView({ combat, kind, onClose }: { combat: Combat; kind: PileKind; onClose: () => void }) {
  if (kind === 'deck') {
    // Sorted, so looking through the draw pile does not give away which card comes next.
    const cards = combat.drawPile.map((card) => card.def).sort(byCostAndName)
    return <CardPanel title="Draw pile" icon={icons.deck} note="Sorted by cost, not in draw order" cards={cards} empty="No cards left. The graveyard gets shuffled in on your next draw." onClose={onClose} />
  }
  const cards = combat.discardPile.map((card) => card.def).reverse()
  return <CardPanel title="Graveyard" icon={icons.discard} note="Latest card first. Shuffled into the draw pile when that runs out" cards={cards} empty="Nothing here yet. Cards you play or discard end up here." onClose={onClose} />
}

/** All cards you take into the next fight. */
export function DeckView({ deck, onClose }: { deck: SpellId[]; onClose: () => void }) {
  const cards = deck.map((id) => CARDS[id]).sort(byCostAndName)
  return <CardPanel title="Your deck" icon={icons.deck} note="A new card always replaces an old one" cards={cards} onClose={onClose} />
}

interface CardPanelProps {
  title: string
  icon: string
  note: string
  cards: CardDef[]
  empty?: string
  onClose: () => void
}

function CardPanel({ title, icon, note, cards, empty, onClose }: CardPanelProps) {
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <header>
          <img src={icon} alt="" />
          <h2>
            {title} <small>{cards.length}</small>
          </h2>
          <p>{note}</p>
          <button className="close" onClick={onClose} aria-label="Close" autoFocus>
            ×
          </button>
        </header>
        {cards.length ? (
          <CardGrid cards={cards} />
        ) : (
          <p className="none">{empty}</p>
        )}
      </div>
    </div>
  )
}

/** `caption` is the text below a card. */
export function CardGrid({ cards, caption }: { cards: CardDef[]; caption?: (card: CardDef) => ReactNode }) {
  return (
    <div className="pile-cards">
      {cards.map((card, i) => (
        <figure key={i}>
          <CardFace def={card} />
          {caption && <figcaption>{caption(card)}</figcaption>}
        </figure>
      ))}
    </div>
  )
}
