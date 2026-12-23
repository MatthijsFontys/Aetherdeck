const cards = import.meta.glob<string>('../images/cards/*.webp', { eager: true, import: 'default' })
const relics = import.meta.glob<string>('../images/relics/*.webp', { eager: true, import: 'default' })

const fileName = (name: string) => `${name.toLowerCase().replaceAll(' ', '-')}.webp`

/** The picture on a card, by its name: flame-wave.webp belongs to Flame Wave. Undefined when there is none yet. */
export const cardArt = (name: string): string | undefined => cards[`../images/cards/${fileName(name)}`]
export const relicArt = (name: string): string | undefined => relics[`../images/relics/${fileName(name)}`]

/** Holding on to the pictures keeps the browser from dropping them and loading them again. */
const ready: HTMLImageElement[] = []

/** Loads and unpacks all pictures in the background, so a card never shows up with an empty window. */
export function loadPictures() {
  for (const src of [...Object.values(cards), ...Object.values(relics)]) {
    const image = new Image()
    image.src = src
    ready.push(image)
    image.decode().catch(() => {}) // a missing picture only leaves its own card empty
  }
}
