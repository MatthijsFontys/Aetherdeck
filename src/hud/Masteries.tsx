import { useState, type CSSProperties } from 'react'
import { cardArt } from '../art/pictures'
import { CARDS, type School } from '../combat/cards'
import { BIG_MASTERIES, bigMasteryOf, canTake, chooseFor, MASTERIES, MAX_IN_BRANCH, MAX_POINTS, missing, pointsOf, type BigMastery, type Mastery, type Points } from '../masteries'
import { sfx } from '../sfx'
import { GOLD, MenuButton } from './Title'

const STORE = 'masteries'
const NAMES: Record<School, string> = { fire: 'Fire', storm: 'Storm', ward: 'Ward', arcane: 'Arcane' }
const COLORS: Record<School, string> = { fire: '#ff7a4d', storm: '#ffd04a', ward: '#5cc3ff', arcane: '#b57bff' }

/** What you chose last time. */
function lastChosen(): Mastery[] {
  try {
    const names: string[] = JSON.parse(localStorage.getItem(STORE)!)
    const known = Object.values(MASTERIES).flat().filter(({ name }) => names.includes(name))
    return known.reduce<Mastery[]>((chosen, mastery) => (canTake(chosen, mastery) ? [...chosen, mastery] : chosen), [])
  } catch {
    return []
  }
}

const pictureOf = ({ picture }: Mastery) => cardArt(CARDS[picture].name)
const schoolsOf = ({ needs }: BigMastery) => Object.keys(needs) as School[]
/** The two colours of a big mastery. Twice the same when it belongs to one branch. */
const colorsOf = (big: BigMastery) => {
  const [first, second = first] = schoolsOf(big)
  return { '--a': COLORS[first], '--b': COLORS[second] } as CSSProperties
}

/** Choose your masteries: two branches on each side, and in the middle the big one that follows from them. */
export function Masteries({ onClose }: { onClose: () => void }) {
  const [chosen, setChosen] = useState(lastChosen)
  /** The big mastery you point at, to see how to get it. */
  const [goal, setGoal] = useState<BigMastery | null>(null)
  const points = pointsOf(chosen)
  const used = chosen.length
  const left = MAX_POINTS - used
  const big = bigMasteryOf(points)

  const change = (next: Mastery[]) => {
    const unlocked = bigMasteryOf(pointsOf(next))
    sfx(unlocked && unlocked !== big ? 'relic' : next.length > used ? 'spark' : 'hover')
    setChosen(next)
    localStorage.setItem(STORE, JSON.stringify(next.map(({ name }) => name)))
  }

  const toggle = (mastery: Mastery) => {
    if (chosen.includes(mastery)) change(chosen.filter((other) => other !== mastery))
    else if (canTake(chosen, mastery)) change([...chosen, mastery])
    else sfx('nope')
  }

  const branch = (school: School) => (
    <Branch key={school} school={school} chosen={chosen} beside={!!goal && !goal.needs[school]} wanted={goal ? chooseFor(goal, chosen) : []} onToggle={toggle} />
  )

  return (
    <div className="masteries" role="dialog" aria-modal="true" aria-label="Masteries">
      <header>
        <h2>Masteries</h2>
        <p className="points">
          {Array.from({ length: MAX_POINTS }, (_, i) => (
            <i key={i} className={i < used ? 'full' : ''} />
          ))}
          {used} of {MAX_POINTS} points used
        </p>
      </header>
      {branch('fire')}
      {branch('storm')}
      <section className="big-mastery">
        <div className="ring">
          {BIG_MASTERIES.map((option, i) => {
            const needs = missing(points, option)
            const reach = needs.reduce((sum, { count }) => sum + count, 0) <= left
            const angle = ((i * 36 + 144) * Math.PI) / 180
            return (
              <button
                key={option.name}
                className={`${option === big ? 'active' : ''} ${reach ? '' : 'far'} ${option === goal ? 'goal' : ''}`}
                style={{ ...colorsOf(option), left: 160 + Math.cos(angle) * 138, top: 160 + Math.sin(angle) * 138 }}
                aria-label={`${option.name}: ${option.text}`}
                onMouseEnter={() => setGoal(option)}
                onMouseLeave={() => setGoal(null)}
                onFocus={() => setGoal(option)}
                onBlur={() => setGoal(null)}
                onClick={() => option !== big && change(chooseFor(option, chosen))}
              >
                <img src={pictureOf(option)} alt="" />
              </button>
            )
          })}
          <Crystal key={big?.name} big={big} />
        </div>
        <Explanation points={points} left={left} big={big} goal={goal} />
      </section>
      {branch('ward')}
      {branch('arcane')}
      <button className="start-over" disabled={!used} onClick={() => change([])}>
        Start over
      </button>
      <MenuButton art={GOLD} className="done" onClick={onClose}>
        Done
      </MenuButton>
    </div>
  )
}

interface BranchProps {
  school: School
  chosen: Mastery[]
  /** You point at a big mastery that does not need this branch. */
  beside: boolean
  /** What you would have after clicking the big mastery you point at. */
  wanted: Mastery[]
  onToggle: (mastery: Mastery) => void
}

function Branch({ school, chosen, beside, wanted, onToggle }: BranchProps) {
  const full = pointsOf(chosen)[school] === MAX_IN_BRANCH
  return (
    <section className={`branch ${beside ? 'beside' : ''}`} style={{ '--a': COLORS[school] } as CSSProperties}>
      <h3>{NAMES[school]}</h3>
      <ol>
        {MASTERIES[school].map((mastery) => {
          const has = chosen.includes(mastery)
          const state = has ? 'taken' : canTake(chosen, mastery) ? 'open' : 'closed'
          const text = full && !has ? `${mastery.text} You already have ${MAX_IN_BRANCH} in ${NAMES[school]}, and that is the most.` : mastery.text
          return (
            <li key={mastery.name} className={`${state} ${wanted.includes(mastery) ? 'needed' : ''}`}>
              <button aria-pressed={has} aria-label={`${mastery.name}: ${text}`} data-tip={text} onClick={() => onToggle(mastery)}>
                <img src={pictureOf(mastery)} alt="" />
              </button>
              <span>{mastery.name}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/** Lights up in the colours of your big mastery. */
function Crystal({ big }: { big?: BigMastery }) {
  return (
    <svg className={`crystal-core ${big ? 'lit' : ''}`} style={big && colorsOf(big)} viewBox="0 0 100 130" aria-hidden="true">
      <path className="half-a" d="M50 4 12 42 22 92 50 126Z" />
      <path className="half-b" d="M50 4 88 42 78 92 50 126Z" />
      <path className="light" d="M50 4 12 42 34 48ZM50 4 34 48 50 54Z" />
      <path className="shade" d="M66 48 88 42 78 92 50 126Z" />
      <path className="edges" d="M50 4 12 42 22 92 50 126 78 92 88 42ZM12 42 34 48 50 54 66 48 88 42M50 4 34 48 50 126 66 48Z" />
    </svg>
  )
}

function Explanation({ points, left, big, goal }: { points: Points; left: number; big?: BigMastery; goal: BigMastery | null }) {
  const shown = goal ?? big
  const none = left === MAX_POINTS
  if (shown) {
    const recipe = schoolsOf(shown).map((school) => `any ${shown.needs[school]} in ${NAMES[school]}`)
    return (
      <div className="explanation" style={colorsOf(shown)}>
        <h3>{shown.name}</h3>
        <p>{shown.text}</p>
        <small>{shown === big ? 'This is your big mastery' : `Needs ${recipe.join(' and ')}. Click to choose`}</small>
      </div>
    )
  }
  // The big masteries you are closest to, if you still have the points for them.
  const count = (option: BigMastery) => missing(points, option).reduce((sum, m) => sum + m.count, 0)
  const near = BIG_MASTERIES.filter((option) => count(option) <= left).sort((a, b) => count(a) - count(b))
  const closest = near.filter((option) => count(option) === count(near[0])).slice(0, 2)
  return (
    <div className="explanation">
      <h3>Your big mastery</h3>
      {none && <p>Go deep into one branch, or mix two. Point at an icon to see where it leads.</p>}
      {!none && !near.length && <p>You cannot reach one like this. Click a mastery to take your point back.</p>}
      {!none &&
        closest.map((option) => (
          <p key={option.name}>
            {missing(points, option).map((m) => `${m.count} more in ${NAMES[m.school]}`).join(' and ')} for <b>{option.name}</b>
          </p>
        ))}
    </div>
  )
}
