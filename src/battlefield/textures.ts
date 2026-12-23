import { effects } from '../art/effects'
import { jellyfishArt } from '../art/jellyfish'
import { mageArt } from '../art/mage'
import { partSvg, type RigArt } from '../art/rig'
import { scenery } from '../art/scenery'

export const RIGS: Record<string, RigArt> = { mage: mageArt, jellyfish: jellyfishArt }

/** Turns all SVG art into canvases that Phaser can use as textures. */
export async function drawTextures(): Promise<Map<string, HTMLCanvasElement>> {
  const sources = new Map<string, string>()
  for (const [name, art] of Object.entries(RIGS)) {
    for (const part of art.parts) sources.set(`${name}.${part.name}`, partSvg(art, part, art.textureScale))
  }
  for (const layer of scenery) sources.set(`scenery.${layer.name}`, layer.svg)
  for (const [name, source] of Object.entries(effects)) sources.set(name, source)

  const drawn = await Promise.all([...sources].map(async ([key, source]) => [key, await rasterize(key, source)] as const))
  return new Map(drawn)
}

async function rasterize(key: string, source: string): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml' }))
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    canvas.getContext('2d')!.drawImage(image, 0, 0)
    return canvas
  } catch (cause) {
    throw new Error(`Could not draw the SVG "${key}"`, { cause })
  } finally {
    URL.revokeObjectURL(url)
  }
}
