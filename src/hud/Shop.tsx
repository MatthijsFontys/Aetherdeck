import { useState, useSyncExternalStore, type ReactNode } from 'react'
import { icons } from '../art/hud'
import { relicArt, roomArt } from '../art/pictures'
import { CARDS, type SpellId } from '../combat/cards'
import { RELICS } from '../combat/relics'
import { PRICES, type Run, type Ware } from '../run'
import { sfx } from '../sfx'
import { CardSwap } from './CardSwap'
import { CardFace } from './Hand'
import { RoomFrame } from './Room'

const WELCOME = 'Welcome, traveler! Seeking some arcane wonders?'
const NO_RELICS = 'Welcome! My relics are for travelers with more coins. But these cards…'
const THANKS = ['A fine choice!', 'Take good care of it!', 'Oh, I will miss that one.']
const TOO_POOR = 'You are a few coins short, my friend.'
const SOLD_OUT = 'You bought everything! What a day!'

export function Shop({ run, onMap }: { run: Run; onMap: () => void }) {
  useSyncExternalStore(run.subscribe, () => run.version)
  const [line, setLine] = useState(run.shop.relics.length ? WELCOME : NO_RELICS)
  const [picked, setPicked] = useState<SpellId | null>(null)
  const { cards, relics } = run.shop

  const bought = () => {
    sfx('coin')
    const all = [...run.shop.cards, ...run.shop.relics]
    setLine(all.every((ware) => ware.sold) ? SOLD_OUT : THANKS[(all.filter((ware) => ware.sold).length - 1) % THANKS.length])
  }
  /** Is there enough money? If not, the merchant says so. */
  const canPay = ({ price }: Ware<unknown>) => {
    if (price <= run.coins) return true
    sfx('nope')
    setLine(TOO_POOR)
    return false
  }

  return (
    <RoomFrame run={run} onMap={onMap} name="The Wandering Emporium" picture="shop" leave="Leave shop">
      <i className="lantern" style={{ left: 217, top: 220 }} />
      <i className="lantern" style={{ left: 624, top: 243 }} />
      <div className="merchant" role="img" aria-label="The merchant, a badger with small glasses">
        <img className="arm" src={roomArt('merchant')} alt="" />
        <img className="body" src={roomArt('merchant')} alt="" />
        {/* A new line starts with a nod. */}
        <img key={line} className="head" src={roomArt('merchant')} alt="" />
      </div>
      <img className="backdrop counter" src={roomArt('shop')} alt="" />
      <p key={line} className="speech" role="status">
        {line}
      </p>
      <div className="wares">
        {cards.map((ware) => (
          <Offer key={ware.id} ware={ware} fullPrice={PRICES[ware.id]} name={CARDS[ware.id].name} coins={run.coins} onClick={() => {
            if (!canPay(ware)) return
            sfx('draw')
            setPicked(ware.id)
          }}>
            <div className="ware-card">
              <CardFace def={CARDS[ware.id]} />
            </div>
          </Offer>
        ))}
        {relics.map((ware) => (
          <Offer key={ware.id} ware={ware} name={RELICS[ware.id].name} tip={RELICS[ware.id].text} coins={run.coins} onClick={() => {
            if (canPay(ware) && run.buyRelic(ware.id)) bought()
          }}>
            <img src={relicArt(RELICS[ware.id].name)} alt="" />
            <strong>{RELICS[ware.id].name}</strong>
          </Offer>
        ))}
      </div>
      {picked && (
        <div className="end-screen">
          <CardSwap
            card={picked}
            deck={run.deck}
            onBack={() => setPicked(null)}
            onReplace={(old) => {
              if (run.buyCard(picked, old)) bought()
              setPicked(null)
            }}
          />
        </div>
      )}
    </RoomFrame>
  )
}

/** `fullPrice` is what it costs without a Collector. */
function Offer({ ware, fullPrice = ware.price, name, tip, coins, onClick, children }: { ware: Ware<unknown>; fullPrice?: number; name: string; tip?: string; coins: number; onClick: () => void; children: ReactNode }) {
  const [refused, setRefused] = useState(0)
  const tooDear = ware.price > coins
  if (ware.sold) return <span className="sold">Sold</span>
  return (
    <button
      key={refused}
      className={`ware ${tooDear ? 'dear' : ''} ${refused ? 'refused' : ''}`}
      aria-label={`Buy ${name} for ${ware.price} coins`}
      data-tip={tip}
      data-explain={tip}
      onClick={() => {
        if (tooDear) setRefused(refused + 1)
        onClick()
      }}
    >
      {children}
      <span className="price">
        <img src={icons.coin} alt="" />
        {fullPrice > ware.price && <s>{fullPrice}</s>}
        {ware.price}
      </span>
    </button>
  )
}
