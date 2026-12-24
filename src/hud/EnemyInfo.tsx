import type { ReactNode } from 'react'
import { enemyPictures, potionPictures } from '../art/enemy-pictures'
import { icons } from '../art/hud'
import { crystals } from '../art/status'
import type { Combat, Enemy } from '../combat/combat'
import { coinText, colorOf, potionOf, stanceOf, STANCES, WEAK } from '../combat/enemies'
import { Status } from './Status'

/** What an enemy is going to do, above its health bar. */
export function IntentBadge({ combat, enemy }: { combat: Combat; enemy: Enemy }) {
  const intent = combat.intentOf(enemy)
  if (intent.kind === 'attack') {
    const amount = intent.hits > 1 ? `${intent.damage}×${intent.hits}` : `${intent.damage}`
    if (!intent.hits) {
      return (
        <div className="intent" data-tip="Out of acorns">
          <img src={icons.acorn} alt="Acorns" />
          <span>0</span>
        </div>
      )
    }
    const { foiled } = intent
    return (
      <div key={intent.damage} className={`intent ${foiled && enemy.foiled ? 'foiled' : ''}`} data-tip={`${intent.cleanses ? 'Removes its Burn and your block, then attacks' : 'Attacks'} for ${amount}${intent.block ? `, gains ${intent.block} block` : ''}${intent.steals ? `, steals ${coinText(intent.steals)}` : ''}`}>
        <img src={icons.sword} alt="Attack" />
        <span>{amount}</span>
        {intent.cleanses && <img src={icons.noBlock} alt="Block does not help" />}
        {intent.block && <img src={icons.shield} alt="Block" />}
        {!!intent.steals && <img src={icons.coin} alt="Steal coins" />}
      </div>
    )
  }
  if (intent.kind === 'summon') {
    return (
      <div className="intent" data-tip={`Calls ${intent.count} helpers`}>
        <img src={enemyPictures[intent.helper.look]} alt="Call helpers" />
        <span>×{intent.count}</span>
      </div>
    )
  }
  if (intent.kind === 'heal') {
    return (
      <div className="intent" data-tip={`Heals ${combat.livingEnemies().length > 1 ? 'everyone ' : ''}${intent.amount}`}>
        <img src={icons.heal} alt="Heal" />
        <span>{intent.amount}</span>
      </div>
    )
  }
  if (intent.kind === 'bathe') {
    return (
      <div className="intent" data-tip="Takes a dust bath">
        <img src={icons.dust} alt="Dust bath" />
      </div>
    )
  }
  if (intent.kind === 'gather') {
    return (
      <div className="intent" data-tip={`Finds ${intent.acorns} acorns`}>
        <img src={icons.acorn} alt="Find acorns" />
        <span>+{intent.acorns}</span>
      </div>
    )
  }
  if (intent.kind === 'eat') {
    const meals = enemy.def.pattern.length - enemy.step
    return (
      <div className="intent" data-tip={meals > 1 ? `Eats. ${meals} meals left` : 'Eats its last meal'}>
        <img src={icons.leaf} alt="Eat" />
        <span>{meals} left</span>
      </div>
    )
  }
  if (intent.kind === 'sleep') {
    return (
      <div className="intent" data-tip={`You draw ${intent.less} cards less next turn`}>
        <img src={icons.sleep} alt="Sleep" />
      </div>
    )
  }
  if (intent.kind === 'stink') {
    return (
      <div className="intent" data-tip={`Sprays ${intent.amount} stink`}>
        <img src={icons.stink} alt="Stink" />
        <span>+{intent.amount}</span>
      </div>
    )
  }
  if (intent.kind === 'spore') {
    return (
      <div className="intent" data-tip="Puts a Spore in your deck">
        <img src={icons.spore} alt="Spore card" />
        <span>+1</span>
      </div>
    )
  }
  if (intent.kind === 'raise') {
    return (
      <div className="intent" data-tip="Raises its sword">
        <img src={icons.raise} alt="Raise its sword" />
      </div>
    )
  }
  if (intent.kind === 'flee') {
    return (
      <div className="intent" data-tip="Flies away">
        <img src={icons.flee} alt="Fly away" />
      </div>
    )
  }
  if (intent.kind === 'dig') {
    return (
      <div className="intent" data-tip="Goes underground">
        <img src={icons.dig} alt="Dig in" />
      </div>
    )
  }
  if (intent.kind === 'guard') {
    return (
      <div className="intent" data-tip={`Gains ${intent.block} block`}>
        <img src={icons.shield} alt="Block" />
      </div>
    )
  }
  return (
    <div className="intent" data-tip={`Gains ${intent.block ? `${intent.block} block and ` : ''}${intent.strength} strength`}>
      {intent.block > 0 && <img src={icons.shield} alt="Block" />}
      <img src={icons.strength} alt="Strength" />
    </div>
  )
}

/** What makes this enemy special right now, below its health bar. */
export function EnemyStatuses({ combat, enemy }: { combat: Combat; enemy: Enemy }) {
  const regrowth = combat.phase === 'player' && combat.regrowth(enemy)
  return (
    <>
      <ColorBadge enemy={enemy} />
      <StanceBadge enemy={enemy} />
      <PotionBadge enemy={enemy} />
      {enemy.dusty && <Status icon={icons.dust} tip="The next card only removes its dust" />}
      {enemy.under && <Status icon={icons.dig} tip="Only Burn can hurt it now" />}
      {enemy.stolen > 0 && <Status icon={icons.coin} amount={enemy.stolen} tip={`Has ${enemy.stolen} of your coins`} />}
      {enemy.acorns > 0 && <AcornStatus combat={combat} enemy={enemy} />}
      {!!regrowth && <Status icon={icons.heal} amount={`+${regrowth}`} tip={`Heals ${regrowth} after your turn`} />}
    </>
  )
}

/** How many it has, and what they are going to do. */
function AcornStatus({ combat, enemy }: { combat: Combat; enemy: Enemy }) {
  const attack = enemy.def.pattern.find((intent) => intent.kind === 'attack')!
  const damage = `${combat.hitOf(enemy, attack.damage)}×${enemy.acorns}`
  return <Status icon={icons.acorn} amount={damage} tip={`Throws ${enemy.acorns} acorns for ${damage}`} />
}

/** What it has now, and what it has next turn. */
function NowAndNext({ kind, picture, tip, next, children }: { kind: string; picture: string; tip: string; next: ReactNode; children: ReactNode }) {
  return (
    <div className="colors" data-tip={tip}>
      <span key={kind} className={kind}>
        <img src={picture} alt="" />
        {children}
      </span>
      <small>next {next}</small>
    </div>
  )
}

/** How the Rusty Knight stands, and what that means. */
function StanceBadge({ enemy }: { enemy: Enemy }) {
  const now = stanceOf(enemy)
  const next = stanceOf(enemy, 1)
  if (!now || !next) return null
  const pictures = { shield: icons.shield, sword: icons.sword }
  return (
    <NowAndNext
      kind={now}
      picture={pictures[now]}
      tip={`Next turn: ${STANCES[next].means}`}
      next={<img src={pictures[next]} alt={STANCES[next].name} />}
    >
      takes {STANCES[now].means}
    </NowAndNext>
  )
}

/** Which potion the Otter Alchemist holds. */
function PotionBadge({ enemy }: { enemy: Enemy }) {
  const now = potionOf(enemy)
  const next = potionOf(enemy, 1)
  if (!now || !next) return null
  const names = { fire: 'Fire', heal: 'Healing', sleep: 'Sleep', cleanse: 'Cleansing' }
  return (
    <NowAndNext kind={now} picture={potionPictures[now]} tip={`Next turn: ${names[next].toLowerCase()} potion`} next={<><img src={potionPictures[next]} alt="" /> {names[next]}</>}>
      {names[now]}
    </NowAndNext>
  )
}

/** Which magic is weak against this enemy. */
function ColorBadge({ enemy }: { enemy: Enemy }) {
  const now = colorOf(enemy)
  const next = colorOf(enemy, 1)
  if (!now || !next) return null
  const name = (school: string) => school[0].toUpperCase() + school.slice(1)
  const percent = `${WEAK * 100}%`
  return (
    <NowAndNext
      kind={now}
      picture={crystals[now]}
      tip={`${name(now)}${now === 'fire' ? ' and Burn' : ''} only ${now === 'fire' ? 'do' : 'does'} ${percent} damage`}
      next={<><img src={crystals[next]} alt="" /> {name(next)}</>}
    >
      {name(now)} only {percent}
    </NowAndNext>
  )
}
