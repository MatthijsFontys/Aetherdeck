import { sporeArt } from './spore-card'

const cards = import.meta.glob<string>('../images/cards/*.webp', { eager: true, import: 'default' })
const relics = import.meta.glob<string>('../images/relics/*.webp', { eager: true, import: 'default' })
const masteries = import.meta.glob<string>('../images/masteries/*.webp', { eager: true, import: 'default' })
const rooms = import.meta.glob<string>('../images/rooms/*.webp', { eager: true, import: 'default' })

const fileName = (name: string) => `${name.toLowerCase().replaceAll(' ', '-').replace('’', '')}.webp`

/** The picture on a card, by its name: flame-wave.webp belongs to Flame Wave. Undefined when there is none yet. */
export const cardArt = (name: string): string | undefined => name === 'Spore' ? sporeArt : cards[`../images/cards/${fileName(name)}`] ?? (name === 'Cinder' ? cardArt('Kindle') : undefined)
export const relicArt = (name: string): string | undefined => relics[`../images/relics/${fileName(name)}`]
export const masteryArt = (name: string): string | undefined => masteries[`../images/masteries/${fileName(name)}`]
export const roomArt = (name: string): string | undefined => rooms[`../images/rooms/${fileName(name)}`]

/** Holding on to the pictures keeps the browser from dropping them and loading them again. */
const ready: HTMLImageElement[] = []

/** Loads and unpacks all pictures in the background, so nothing shows up with an empty picture. */
export function loadPictures() {
  for (const src of [...Object.values(cards), ...Object.values(relics), ...Object.values(masteries), ...Object.values(rooms)]) {
    const image = new Image()
    image.src = src
    ready.push(image)
    image.decode().catch(() => {}) // a missing picture only leaves its own place empty
  }
}
