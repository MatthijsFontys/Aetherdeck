import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { cardFrames } from '../art/card-frame'
import { cardMarks } from '../art/card-marks'
import { uri } from '../art/icon'
import { cardArt } from '../art/pictures'
import { titleArt } from '../art/title'
import type { CardDef } from '../combat/cards'
import { SHUFFLE_FLIGHT, type Card, type Combat } from '../combat/combat'
import { sfx } from '../sfx'

const DRAW_SPOT = { x: 52, y: 664 }
const DISCARD_SPOT = { x: 1228, y: 664 }
const cardBack = uri(titleArt.cardGold)
/** Let go of a dragged card above this line to play it. */
const PLAY_LINE = 500

interface Drag {
  uid: number
  startX: number
  startY: number
  x: number
  y: number
}

/**
 * Every card in the deck is always on the page. Cards only change place, so a single CSS
 * transition covers drawing, playing, discarding and making room in the hand.
 */
export function Hand({ combat, keys }: { combat: Combat; /** Whether 1 to 9 play a card. */ keys: boolean }) {
  const [hovered, setHovered] = useState<number | null>(null)
  const [refused, setRefused] = useState<number | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const layer = useRef<HTMLDivElement>(null)

  const toStage = (e: PointerEvent) => {
    const box = layer.current!.getBoundingClientRect()
    return { x: ((e.clientX - box.left) / box.width) * 1280, y: ((e.clientY - box.top) / box.height) * 720 }
  }

  const tryPlay = (card: Card) => {
    setHovered(null)
    if (combat.play(card)) return
    if (combat.phase !== 'player') return
    sfx('nope')
    setRefused(card.uid)
    setTimeout(() => setRefused(null), 350)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!keys || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return
      const card = combat.hand[Number(e.key) - 1]
      if (card) tryPlay(card)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const hoverIndex = combat.hand.findIndex((c) => c.uid === hovered)

  const place = (card: Card): { style: CSSProperties; zone: string } => {
    const at = (x: number, y: number, angle: number, scale: number) => `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})`
    const i = combat.hand.indexOf(card)
    if (i >= 0) {
      if (drag?.uid === card.uid) return { zone: 'drag', style: { transform: at(drag.x, drag.y, 0, 1.1), zIndex: 60 } }
      const n = combat.hand.length
      const offset = i - (n - 1) / 2
      const spacing = Math.min(147, 780 / n)
      if (i === hoverIndex) return { zone: 'hand', style: { transform: at(640 + offset * spacing, 574, 0, 1.32), zIndex: 50 } }
      const shove = hoverIndex < 0 ? 0 : Math.sign(i - hoverIndex) * (Math.abs(i - hoverIndex) === 1 ? 34 : 16)
      return { zone: 'hand', style: { transform: at(640 + offset * spacing + shove, 620 + offset * offset * 3.5, offset * 3, 1), zIndex: 10 + i } }
    }
    if (combat.playing.includes(card)) return { zone: 'playing', style: { transform: at(640, 330, 0, 0.9), zIndex: 70 } }
    if (combat.planted === card) return { zone: 'planted', style: { transform: at(640, 300, 0, 1.15), zIndex: 70 } }
    if (combat.shuffling.includes(card)) {
      // The flight itself is an animation in style.css. Every card takes a slightly different arc.
      const flight = { '--rise': `${-200 - (card.uid % 4) * 26}px`, animationDuration: `${SHUFFLE_FLIGHT}ms` } as CSSProperties
      return { zone: 'to-deck', style: { ...flight, transform: at(DRAW_SPOT.x, DRAW_SPOT.y, 0, 1), zIndex: 72 } }
    }
    const inDraw = combat.drawPile.includes(card)
    const spot = inDraw ? DRAW_SPOT : DISCARD_SPOT
    return { zone: 'pile', style: { transform: at(spot.x, spot.y, inDraw ? -30 : 30, 0.15), zIndex: 5 } }
  }

  return (
    <div className="hand" ref={layer}>
      {combat.cards.map((card) => {
        const { style, zone } = place(card)
        const inHand = zone === 'hand' || zone === 'drag'
        const playable = combat.canPlay(card)
        const rooted = inHand && combat.rooted === card
        const marked = inHand && combat.marked === card
        const armed = zone === 'drag' && playable && drag!.y < PLAY_LINE
        return (
          <div
            key={card.uid}
            className={`card-slot ${zone}`}
            style={style}
            data-tip={rooted ? 'Cannot be played this turn' : marked ? 'Play it to weaken the dive' : undefined}
            onPointerEnter={() => {
              if (zone !== 'hand' || drag) return
              setHovered(card.uid)
              sfx('hover')
            }}
            onPointerLeave={() => setHovered((h) => (h === card.uid ? null : h))}
            onPointerDown={(e) => {
              if (zone !== 'hand' || e.button !== 0) return
              e.currentTarget.setPointerCapture(e.pointerId)
              const { x, y } = toStage(e)
              setDrag({ uid: card.uid, startX: x, startY: y, x, y })
            }}
            onPointerMove={(e) => {
              if (drag?.uid === card.uid) setDrag({ ...drag, ...toStage(e) })
            }}
            onPointerUp={() => {
              if (drag?.uid !== card.uid) return
              const clicked = Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < 8
              setDrag(null)
              if (clicked || drag.y < PLAY_LINE) tryPlay(card)
              else setHovered(null)
            }}
            onPointerCancel={() => setDrag(null)}
          >
            {zone === 'to-deck' && <img className="back" src={cardBack} alt="" />}
            <CardFace def={card.def} cost={combat.costOf(card)} now={inHand ? combat.damageNow(card) : null} text={inHand ? combat.textNow(card) : undefined} className={`${playable ? 'playable' : zone === 'planted' ? '' : 'dim'} ${armed ? 'armed' : ''} ${refused === card.uid ? 'refused' : ''}`} />
            {rooted && <CardMark picture={cardMarks.roots} label="Rooted" />}
            {marked && <CardMark picture={cardMarks.lightning} label="Marked" />}
          </div>
        )
      })}
    </div>
  )
}

/** Something an enemy did to a card in your hand. */
function CardMark({ picture, label }: { picture: string; label: string }) {
  return (
    <div className="card-mark">
      <img src={picture} alt="" draggable={false} />
      <b>{label}</b>
    </div>
  )
}

interface CardFaceProps {
  /** Only what you can see of a card, so the design page can also show cards that do not exist yet. */
  def: Pick<CardDef, 'school' | 'name' | 'cost' | 'text' | 'unplayable'>
  className?: string
  /** Used when the card has no picture yet. */
  fallbackArt?: string
  /** Damage it would do now, for cards where that changes. */
  now?: number | null
  /** What it costs now, if that is not the normal cost. */
  cost?: number
  /** Its text with the numbers of this moment. The ones that changed are green. */
  text?: string
}

export function CardFace({ def: look, className = '', fallbackArt, now = null, cost = look.cost, text = look.text }: CardFaceProps) {
  const frame = cardFrames[look.school]
  const printed = look.text.split(/[{}]/)
  return (
    <div className={`card ${look.school} ${className}`} data-explain={look.text}>
      <img className="frame" src={frame.back} alt="" draggable={false} />
      <img className="art" src={cardArt(look.name) ?? fallbackArt} alt="" decoding="sync" draggable={false} />
      <img className="frame" src={frame.front} alt="" draggable={false} />
      <CardName name={look.name} />
      {!look.unplayable && <div className={`cost ${cost < look.cost ? 'cheaper' : cost > look.cost ? 'dearer' : ''}`}>{cost}</div>}
      <p className={look.text.length > 64 ? 'long' : ''}>{text.split(/[{}]/).map((part, i) => (i % 2 ? <b key={i} className={part === printed[i] ? '' : 'better'}>{part}</b> : part))}</p>
      {now !== null && (
        <span className="now" aria-label={`${now} damage now`}>
          {now}
        </span>
      )}
    </div>
  )
}

/** Rough width of a name in letters. An I is narrow and an M is wide, and that matters on a ribbon this small. */
const nameWidth = (name: string) => [...name.toUpperCase()].reduce((sum, c) => sum + (' I!'.includes(c) ? 0.45 : 'MW'.includes(c) ? 1.3 : 1), 0)

/** The name follows the curve of the ribbon. Long names get smaller, so they always fit. */
function CardName({ name }: { name: string }) {
  const curve = useId()
  return (
    <svg className="name" viewBox="0 0 152 44" role="img" aria-label={name}>
      <path id={curve} d="M29 26.500 Q84 19 141 27.500" fill="none" />
      <text fontSize={Math.min(16, 168 / nameWidth(name))} textAnchor="middle">
        <textPath href={`#${curve}`} startOffset="50%">
          {name.toUpperCase()}
        </textPath>
      </text>
    </svg>
  )
}
