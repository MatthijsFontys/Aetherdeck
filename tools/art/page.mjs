// These functions run inside the browser page.

export async function inspect(art, ref, zoom, before) {
  const lint = []
  const images = {}
  const load = async (label, url) => {
    const image = new Image()
    image.src = url
    try {
      await image.decode()
      return image
    } catch {
      lint.push({ level: 'ERROR', text: `"${label}" is not a valid SVG and draws nothing (often a duplicated attribute or an unclosed tag)` })
      return null
    }
  }
  const asUrl = (s) => (s.startsWith('data:') ? s : `data:image/svg+xml,${encodeURIComponent(s)}`)
  const badValues = (label, s) => {
    if (/NaN|undefined|Infinity/.test(s)) lint.push({ level: 'ERROR', text: `"${label}" contains NaN, undefined or Infinity` })
  }

  if (art.kind === 'sheet') {
    const items = []
    for (const [label, s] of art.items) {
      const source = asUrl(s)
      const markup = decodeURIComponent(source)
      badValues(label, markup)
      const image = await load(label, source)
      if (!image) continue
      const box = (markup.match(/viewBox="([^"]+)"/)?.[1] ?? `0 0 ${image.naturalWidth} ${image.naturalHeight}`).split(/[ ,]+/).map(Number)
      items.push({ label, markup, box })
    }
    // Icons are small, so redraw them large before looking closely.
    const paint = async (c, item, x, y, size) => {
      const k = size / Math.max(item.box[2], item.box[3])
      const w = item.box[2] * k
      const h = item.box[3] * k
      const sized = item.markup.slice(item.markup.indexOf('<svg')).replace(/ width="[^"]*"/, ` width="${Math.ceil(w)}"`).replace(/ height="[^"]*"/, ` height="${Math.ceil(h)}"`)
      const image = await load(item.label, `data:image/svg+xml,${encodeURIComponent(sized)}`)
      if (image) c.ctx.drawImage(image, x, y, w, h)
      return k
    }
    const cell = items.length > 6 ? 280 : 440
    const cols = Math.min(items.length > 6 ? 4 : 3, items.length)
    const c = makeCanvas(cols * cell, Math.ceil(items.length / cols) * (cell + 110), '#8fc05c')
    for (const [i, item] of items.entries()) {
      const x = (i % cols) * cell
      const y = Math.floor(i / cols) * (cell + 110)
      await paint(c, item, x + 15, y + 15, cell - 30)
      await paint(c, item, x + 15, y + cell + 5, 70)
      await paint(c, item, x + 105, y + cell + 5, 38)
      await paint(c, item, x + 160, y + cell + 5, 28)
      text(c.ctx, item.label, x + 200, y + cell + 30)
      if (items.length <= 6) {
        const close = makeCanvas(900 * Math.min(1, item.box[2] / item.box[3]), 900 * Math.min(1, item.box[3] / item.box[2]), '#ff3df2')
        ruler(close, item.box, await paint(close, item, 0, 0, 900))
        images[`item-${item.label}`] = close.canvas.toDataURL()
      }
    }
    images.plain = c.canvas.toDataURL()
    if (before) {
      const old = await load('previous run', before)
      const both = makeCanvas(c.canvas.width * 2 + 10, c.canvas.height, '#fff')
      if (old) both.ctx.drawImage(old, 0, 0)
      both.ctx.drawImage(c.canvas, c.canvas.width + 10, 0)
      text(both.ctx, 'PREVIOUS', 10, 20)
      text(both.ctx, 'NOW', c.canvas.width + 20, 20)
      images.progress = both.canvas.toDataURL()
    }
    if (ref?.crops) {
      const theirs = await load('reference', ref.image)
      const pairs = items.filter((item) => ref.crops[item.label])
      const compare = makeCanvas(960, pairs.length * 480, '#8fc05c')
      for (const [i, item] of pairs.entries()) {
        await paint(compare, item, 10, i * 480 + 5, 460)
        const [x, y, w, h] = ref.crops[item.label]
        const k = Math.min(470 / w, 470 / h)
        compare.ctx.drawImage(theirs, x, y, w, h, 485, i * 480 + 5, w * k, h * k)
        text(compare.ctx, `MINE: ${item.label}`, 10, i * 480 + 22)
        text(compare.ctx, 'REFERENCE', 490, i * 480 + 22)
      }
      images.compare = compare.canvas.toDataURL()
    }
    return { images, lint, score: null }
  }

  // ---- load parts and lint each one
  const parts = []
  const names = new Set(art.parts.map((p) => p.name))
  for (const part of art.parts) {
    badValues(part.name, part.svg)
    if (part.parent && !names.has(part.parent)) lint.push({ level: 'ERROR', text: `"${part.name}" has an unknown parent "${part.parent}"` })
    const image = await load(part.name, asUrl(part.svg))
    parts.push({ ...part, image })
    if (image && !art.layers) lintEdges(part, image, lint)
    const [x, y, w, h] = part.box
    const [px, py] = part.pivot
    if (!art.layers && (px < x - w || px > x + 2 * w || py < y - h || py > y + 2 * h)) lint.push({ level: 'CHECK', text: `"${part.name}" turns around a joint far outside its own box` })
  }
  if (!art.layers) {
    for (const needed of ['eyes', 'eyesHurt']) if (!names.has(needed)) lint.push({ level: 'ERROR', text: `The game needs a part named "${needed}"` })
  }

  const boxes = art.parts.map((p) => p.box)
  const pad = art.layers ? 0 : 20
  const view = art.layers
    ? [0, 0, 1280, 720]
    : [
        Math.min(...boxes.map((b) => b[0])) - pad,
        Math.min(...boxes.map((b) => b[1])) - pad,
        Math.max(...boxes.map((b) => b[0] + b[2])) - Math.min(...boxes.map((b) => b[0])) + pad * 2,
        Math.max(...boxes.map((b) => b[1] + b[3])) - Math.min(...boxes.map((b) => b[1])) + pad * 2,
      ]
  const [vx, vy, vw, vh] = view
  const MAGENTA = '#ff3df2'

  // ---- the whole drawing, with a ruler to find coordinates
  const fit = 1000 / Math.max(vw, vh)
  const full = drawView(parts, view, fit, '#b9dc7c')
  images.plain = full.canvas.toDataURL()
  if (before) {
    const old = await load('previous run', before)
    const c = makeCanvas(full.canvas.width * 2 + 10, full.canvas.height, '#fff')
    if (old) c.ctx.drawImage(old, 0, 0, full.canvas.width, full.canvas.height)
    c.ctx.drawImage(full.canvas, full.canvas.width + 10, 0)
    text(c.ctx, 'PREVIOUS', 10, 24)
    text(c.ctx, 'NOW', full.canvas.width + 20, 24)
    images.progress = c.canvas.toDataURL()
  }
  ruler(full, view, fit)
  images.full = full.canvas.toDataURL()

  // ---- close-ups on magenta, where every hole and loose edge shows
  const tile = (box) => {
    const k = 1000 / Math.max(box[2], box[3])
    const c = drawView(parts, box, k, MAGENTA)
    ruler(c, box, k)
    return c.canvas.toDataURL()
  }
  if (zoom) {
    images.zoom = tile(zoom)
    if (ref?.view) {
      // The same area of the reference, with the same ruler, to measure from.
      const k = 1000 / Math.max(zoom[2], zoom[3])
      const c = makeCanvas(zoom[2] * k, zoom[3] * k, '#fff')
      const perX = ref.crop[2] / ref.view[2]
      const perY = ref.crop[3] / ref.view[3]
      c.ctx.imageSmoothingQuality = 'high'
      c.ctx.drawImage(await load('reference', ref.image), ref.crop[0] + (zoom[0] - ref.view[0]) * perX, ref.crop[1] + (zoom[1] - ref.view[1]) * perY, zoom[2] * perX, zoom[3] * perY, 0, 0, c.canvas.width, c.canvas.height)
      ruler(c, zoom, k)
      images['zoom-reference'] = c.canvas.toDataURL()
    }
  }
  const cols = vw > vh * 1.4 ? 3 : 2
  const rows = vh > vw * 1.4 ? 3 : 2
  const over = 1.12 // tiles overlap a little, so nothing hides on a seam
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) images[`tile-${r + 1}${c + 1}`] = tile([vx + (vw / cols) * c, vy + (vh / rows) * r, (vw / cols) * over, (vh / rows) * over])
  }

  if (!art.layers) {
    // ---- poses: joints pushed further than the game does
    const swing = (amount) => Object.fromEntries(parts.map((p, i) => [p.name, p.parent && /eye|mouth|brow|bang/i.test(p.name) ? 0 : amount * (i % 2 ? -1 : 1)]))
    const limbs = (amount) => Object.fromEntries(parts.map((p) => [p.name, /arm|leg|tentacle|wing|tail/i.test(p.name) ? amount : 0]))
    const poses = [['rest', {}], ['sway A', swing(0.09)], ['sway B', swing(-0.09)], ['limbs back', limbs(-0.36)], ['limbs forward', limbs(0.3)], ['hurt', {}, true]]
    const k = 480 / Math.max(vw, vh)
    const sheet = makeCanvas(vw * k * 3, (vh * k + 26) * 2, MAGENTA)
    for (const [i, [label, pose, hurt]] of poses.entries()) {
      const c = drawView(parts, view, k, MAGENTA, pose, hurt)
      const x = (i % 3) * vw * k
      const y = Math.floor(i / 3) * (vh * k + 26)
      sheet.ctx.drawImage(c.canvas, x, y)
      text(sheet.ctx, label, x + 8, y + vh * k + 18)
    }
    images.poses = sheet.canvas.toDataURL()

    // ---- as small as the player sees it, next to its silhouette
    const small = 285 / vh
    const game = makeCanvas(vw * small * 2 * 2, 285 * 2, '#a9d873')
    const crisp = drawView(parts, view, small * 1.5, null)
    game.ctx.drawImage(crisp.canvas, 0, 0, vw * small, 285)
    const dark = makeCanvas(crisp.canvas.width, crisp.canvas.height)
    dark.ctx.drawImage(crisp.canvas, 0, 0)
    dark.ctx.globalCompositeOperation = 'source-in'
    dark.ctx.fillStyle = '#2b2140'
    dark.ctx.fillRect(0, 0, dark.canvas.width, dark.canvas.height)
    game.ctx.drawImage(dark.canvas, vw * small, 0, vw * small, 285)
    game.ctx.imageSmoothingEnabled = false
    game.ctx.drawImage(crisp.canvas, vw * small * 2, 0, vw * small * 2, 570)
    text(game.ctx, 'game size, silhouette, and game size enlarged', 10, 560)
    images.game = game.canvas.toDataURL()

    lintShape(parts, view, lint)
  }

  // ---- against the reference
  let score = null
  if (ref) {
    const image = await load('reference', ref.image)
    const [rx, ry, rw, rh] = ref.view
    const k = 700 / Math.max(rw, rh)
    const theirs = makeCanvas(rw * k, rh * k)
    theirs.ctx.imageSmoothingQuality = 'high'
    theirs.ctx.drawImage(image, ...ref.crop, 0, 0, rw * k, rh * k)
    const mine = drawView(parts, [rx, ry, rw, rh], k, null)
    const overlay = makeCanvas(rw * k, rh * k)
    overlay.ctx.drawImage(theirs.canvas, 0, 0)
    overlay.ctx.globalAlpha = 0.5
    overlay.ctx.drawImage(mine.canvas, 0, 0)
    const compare = makeCanvas(rw * k * 3 + 20, rh * k, '#fff')
    const onGreen = drawView(parts, [rx, ry, rw, rh], k, '#b9dc7c')
    for (const [i, c] of [onGreen, theirs, overlay].entries()) {
      ruler(c, [rx, ry, rw, rh], k)
      compare.ctx.drawImage(c.canvas, i * (rw * k + 10), 0)
      text(compare.ctx, ['MINE', 'REFERENCE', 'OVERLAY'][i], i * (rw * k + 10) + 60, 40)
    }
    images.compare = compare.canvas.toDataURL()
    // Clean copies for measuring: the ruler must not count.
    const target = makeCanvas(rw * k, rh * k)
    target.ctx.drawImage(image, ...ref.crop, 0, 0, rw * k, rh * k)
    score = measure(mine, target, [rx, ry], k, lint)
  }
  return { images, lint, score }
}

export function makeCanvas(w, h, fill) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(w)
  canvas.height = Math.ceil(h)
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (fill) {
    ctx.fillStyle = fill
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  return { canvas, ctx }
}

export function text(ctx, value, x, y) {
  ctx.font = 'bold 15px sans-serif'
  ctx.lineWidth = 4
  ctx.strokeStyle = '#fff'
  ctx.strokeText(value, x, y)
  ctx.fillStyle = '#111'
  ctx.fillText(value, x, y)
}

/** Draws the parts exactly like the game nests them: a part first, then its children. */
export function drawView(parts, [vx, vy, vw, vh], k, fill, pose = {}, hurt = false) {
  const c = makeCanvas(vw * k, vh * k, fill)
  const walk = (part, from) => {
    const hidden = hurt ? part.name === 'eyes' : part.hidden
    if (hidden) return
    c.ctx.save()
    c.ctx.translate(part.pivot[0] - from[0], part.pivot[1] - from[1])
    c.ctx.rotate(pose[part.name] ?? 0)
    if (part.image) c.ctx.drawImage(part.image, part.box[0] - part.pivot[0], part.box[1] - part.pivot[1], part.box[2], part.box[3])
    for (const child of parts) if (child.parent === part.name) walk(child, part.pivot)
    c.ctx.restore()
  }
  c.ctx.setTransform(k, 0, 0, k, -vx * k, -vy * k)
  for (const part of parts) if (!part.parent) walk(part, [0, 0])
  c.ctx.setTransform(1, 0, 0, 1, 0, 0)
  return c
}

export function ruler({ canvas, ctx }, [vx, vy, vw, vh], k) {
  const step = [10, 20, 25, 50, 100, 200].find((s) => Math.max(vw, vh) / s <= 12) ?? 250
  ctx.font = '12px sans-serif'
  ctx.lineWidth = 1
  for (let x = Math.ceil(vx / step) * step; x < vx + vw; x += step) line((x - vx) * k, 0, (x - vx) * k, canvas.height, x, (x - vx) * k + 3, 12)
  for (let y = Math.ceil(vy / step) * step; y < vy + vh; y += step) line(0, (y - vy) * k, canvas.width, (y - vy) * k, y, 3, (y - vy) * k - 3)
  function line(x1, y1, x2, y2, label, lx, ly) {
    ctx.strokeStyle = '#00000026'
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
    ctx.strokeStyle = '#ffffffd0'
    ctx.lineWidth = 3
    ctx.strokeText(label, lx, ly)
    ctx.lineWidth = 1
    ctx.fillStyle = '#000'
    ctx.fillText(label, lx, ly)
  }
}

/** Solid paint on the border of a part means the box cuts the drawing off. */
export function lintEdges(part, image, lint) {
  const w = image.naturalWidth
  const h = image.naturalHeight
  const c = makeCanvas(w, h)
  c.ctx.drawImage(image, 0, 0)
  const alpha = c.ctx.getImageData(0, 0, w, h).data
  const at = (x, y) => alpha[(y * w + x) * 4 + 3]
  const sides = { left: [h, (i) => at(1, i)], right: [h, (i) => at(w - 2, i)], top: [w, (i) => at(i, 1)], bottom: [w, (i) => at(i, h - 2)] }
  for (const [side, [length, get]] of Object.entries(sides)) {
    let solid = 0
    for (let i = 0; i < length; i++) if (get(i) > 60) solid++
    if (solid > 2) lint.push({ level: 'ERROR', text: `"${part.name}" is cut off at the ${side} of its box; make the box larger` })
  }
  let any = false
  for (let i = 3; i < alpha.length && !any; i += 4) any = alpha[i] > 20
  if (!any) lint.push({ level: 'ERROR', text: `"${part.name}" is empty` })
}

/** Finds see-through holes inside the drawing, narrow gaps between parts, and loose bits. */
export function lintShape(parts, view, lint) {
  const k = 500 / Math.max(view[2], view[3])
  const { canvas, ctx } = drawView(parts, view, k, null)
  const { width: w, height: h } = canvas
  const data = ctx.getImageData(0, 0, w, h).data
  const solid = new Uint8Array(w * h)
  for (let i = 0; i < solid.length; i++) solid[i] = data[i * 4 + 3] > 200 ? 1 : 0

  const regions = (mask, value) => {
    const seen = new Uint8Array(w * h)
    const found = []
    for (let start = 0; start < mask.length; start++) {
      if (seen[start] || mask[start] !== value) continue
      const stack = [start]
      const r = { area: 0, x: 0, y: 0, border: false }
      seen[start] = 1
      while (stack.length) {
        const i = stack.pop()
        const x = i % w
        const y = (i / w) | 0
        r.area++
        r.x += x
        r.y += y
        if (!x || !y || x === w - 1 || y === h - 1) r.border = true
        for (const [n, ok] of [[i - 1, x > 0], [i + 1, x < w - 1], [i - w, y > 0], [i + w, y < h - 1]]) {
          if (ok && !seen[n] && mask[n] === value) {
            seen[n] = 1
            stack.push(n)
          }
        }
      }
      found.push(r)
    }
    return found
  }
  const place = (r) => `around (${Math.round(view[0] + r.x / r.area / k)}, ${Math.round(view[1] + r.y / r.area / k)}), about ${Math.round(Math.sqrt(r.area) / k)} units wide`

  for (const r of regions(solid, 0)) if (!r.border && r.area > 6) lint.push({ level: 'CHECK', text: `See-through hole ${place(r)}. Meant to be there, or a gap between parts?` })

  // Close every slit narrower than a few units, then see what got filled that is not a hole already.
  const reach = 5
  const grow = (mask, value) => {
    const next = new Uint8Array(mask)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (mask[y * w + x] === value) continue
      near: for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
        const xx = x + dx
        const yy = y + dy
        if (dx * dx + dy * dy <= reach * reach && xx >= 0 && yy >= 0 && xx < w && yy < h && mask[yy * w + xx] === value) {
          next[y * w + x] = value
          break near
        }
      }
    }
    return next
  }
  const closed = grow(grow(solid, 1), 0)
  const slit = new Uint8Array(w * h)
  for (let i = 0; i < slit.length; i++) slit[i] = closed[i] && !solid[i] ? 1 : 0
  const slits = regions(slit, 1).filter((r) => r.area > 34).sort((a, b) => b.area - a.area).slice(0, 8)
  for (const r of slits) lint.push({ level: 'CHECK', text: `Narrow gap ${place(r)}. Should these shapes touch?` })

  const bodies = regions(solid, 1).sort((a, b) => b.area - a.area)
  for (const r of bodies.slice(1).filter((b) => b.area > 6).slice(0, 8)) lint.push({ level: 'CHECK', text: `Loose bit ${place(r)}. Meant to float, or disconnected?` })
}

/** Compares colours in a coarse grid, only where I painted something. A hint, not a verdict. */
export function measure(mine, target, [rx, ry], k, lint) {
  const { width: w, height: h } = mine.canvas
  const a = mine.ctx.getImageData(0, 0, w, h).data
  const b = target.ctx.getImageData(0, 0, w, h).data
  const cell = 20
  const cells = []
  for (let cy = 0; cy + cell <= h; cy += cell) for (let cx = 0; cx + cell <= w; cx += cell) {
    const sum = [0, 0, 0, 0, 0, 0]
    let painted = 0
    for (let y = cy; y < cy + cell; y++) for (let x = cx; x < cx + cell; x++) {
      const i = (y * w + x) * 4
      if (a[i + 3] < 200) continue
      painted++
      for (let c = 0; c < 3; c++) {
        sum[c] += a[i + c]
        sum[c + 3] += b[i + c]
      }
    }
    if (painted < cell * cell * 0.3) continue
    const diff = Math.hypot(sum[0] - sum[3], sum[1] - sum[4], sum[2] - sum[5]) / painted
    cells.push({ diff, x: Math.round(rx + (cx + cell / 2) / k), y: Math.round(ry + (cy + cell / 2) / k) })
  }
  if (!cells.length) return 0
  const worst = [...cells].sort((p, q) => q.diff - p.diff).slice(0, 6)
  lint.push({ level: 'CHECK', text: `Differs most from the reference at ${worst.map((c) => `(${c.x}, ${c.y})`).join(' ')}` })
  return Math.max(0, 100 - cells.reduce((s, c) => s + c.diff, 0) / cells.length)
}
