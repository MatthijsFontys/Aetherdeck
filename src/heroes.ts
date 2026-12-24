import { portrait } from './art/portrait'

/** The two mages you can play as. Only the pictures differ, the rules are the same. */
export const HEROES = {
  wizard: { name: 'Wizard', standing: 'mage', kneeling: 'mageKneeling', victorious: 'mageVictory', portrait: portrait('mage'), pawn: 'pawn' },
  sorceress: { name: 'Sorceress', standing: 'mageGirl', kneeling: 'mageGirlKneeling', victorious: 'mageGirlVictory', portrait: portrait('mageGirl'), pawn: 'pawnGirl' },
} as const

export type HeroId = keyof typeof HEROES
export const HERO_IDS = Object.keys(HEROES) as HeroId[]

const KEY = 'hero'
let chosen: HeroId = HERO_IDS.find((id) => id === localStorage.getItem(KEY)) ?? 'wizard'
const listeners = new Set<() => void>()

export const getHero = () => chosen

export function chooseHero(id: HeroId) {
  chosen = id
  localStorage.setItem(KEY, id)
  for (const listener of listeners) listener()
}

export function onHeroChange(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
