const files = import.meta.glob<string>('../images/cards/*.webp', { eager: true, import: 'default' })

/** The picture on a card, by its name: flame-wave.webp belongs to Flame Wave. Undefined when there is none yet. */
export const cardArt = (name: string): string | undefined => files[`../images/cards/${name.toLowerCase().replaceAll(' ', '-')}.webp`]

/** Holding on to the pictures keeps the browser from dropping them and loading them again. */
const ready: HTMLImageElement[] = []

/** Loads and unpacks all pictures in the background, so a card never shows up with an empty window. */
export function loadCardArt() {
  for (const src of Object.values(files)) {
    const image = new Image()
    image.src = src
    ready.push(image)
    image.decode().catch(() => {}) // a missing picture only leaves its own card empty
  }
}
