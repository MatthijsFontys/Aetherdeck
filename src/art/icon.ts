import { svg } from './rig'

/** Turns an SVG string into something an <img> can show. */
export const uri = (s: string) => `data:image/svg+xml,${encodeURIComponent(s)}`

/** Square icon, drawn in a 48x48 area. */
export const icon = (body: string, defs = '') => uri(svg('0 0 48 48', 96, 96, defs, body))
