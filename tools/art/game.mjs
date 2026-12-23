// Plays a few moments of a fight and photographs both characters up close.
//   npm run art:game            -> art-checks/game/*.png
//   npm run art:game -- trees golem   -> against another enemy: an id from ENCOUNTERS in src/combat/enemies.ts
//   npm run art:game -- trees   -> art-checks/game-trees/*.png, so several people can work at once
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { openBrowser } from './shared.mjs'

const [label, enemy = 'jelly'] = process.argv.slice(2)
const out = label ? `art-checks/game-${label}` : 'art-checks/game'
const cacheDir = `node_modules/.vite-art-game-${process.pid}`
const vite = await createServer({ cacheDir, server: { port: 0, host: '127.0.0.1', hmr: false }, logLevel: 'error' })
await vite.listen()
const browser = await openBrowser()
let failed = false
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 })
  page.on('pageerror', (e) => ((failed = true), console.log('ERROR in the game:', e.message)))
  await page.goto(vite.resolvedUrls.local[0])
  // The starting deck against the chosen enemy, through the test fight on the title screen.
  await page.evaluate((encounter) => localStorage.setItem('test-fight', JSON.stringify({ encounter, deck: ['fireball', 'fireball', 'shield', 'shield', 'lightning', 'arcane'] })), enemy)
  await page.click('.title .test', { timeout: 25000 })
  await page.click('.test-setup .go')
  await page.waitForFunction(() => window.combat?.phase === 'player' && window.combat.hand.length >= 5, null, { timeout: 25000 })
  await page.waitForTimeout(900)

  const moments = []
  const snap = async (label) => moments.push([label, (await page.screenshot()).toString('base64')])
  const play = (id) =>
    page.evaluate((spell) => {
      const { combat } = window
      const card = combat.cards.find((c) => c.def.id === spell && !combat.hand.includes(c)) ?? combat.hand.find((c) => c.def.id === spell)
      combat.drawPile = combat.drawPile.filter((c) => c !== card)
      if (!combat.hand.includes(card)) combat.hand = [...combat.hand, card]
      combat.mana = 3
      combat.play(card)
    }, id)
  const idle = () => page.waitForFunction(() => !window.combat.playing.length, null, { timeout: 8000 })

  await snap('idle')
  await page.waitForTimeout(700)
  await snap('idle, a moment later')
  await play('fireball')
  await page.waitForTimeout(110)
  await snap('wind-up')
  await page.waitForFunction(() => window.combat.enemies[0].hp < window.combat.enemies[0].maxHp, null, { polling: 16 })
  await page.waitForTimeout(110)
  await snap('enemy hit')
  await idle()
  await page.evaluate(() => void window.combat.endTurn())
  await page.waitForFunction(() => window.combat.hero.hp < 60 || window.combat.turn > 1, null, { polling: 16, timeout: 12000 })
  await page.waitForTimeout(90)
  await snap('mage hit')
  await page.waitForFunction(() => window.combat.phase === 'player' && window.combat.hand.length >= 5, null, { timeout: 12000 })
  await page.waitForTimeout(900)
  await snap('next turn')

  const sheet = await browser.newPage({ viewport: { width: 1560, height: 1110 } })
  const show = async (file, [x, y, w, h]) => {
    const k = 520 / w
    await sheet.setViewportSize({ width: 1560, height: Math.ceil(h * k + 35) * 2 })
    await sheet.setContent(
      `<body style="margin:0;background:#fff;font:bold 15px sans-serif">${moments
        .map(([label, data]) => `<div style="float:left;width:520px;height:${h * k + 35}px;position:relative;overflow:hidden"><div style="width:520px;height:${h * k}px;overflow:hidden;position:relative"><img src="data:image/png;base64,${data}" style="position:absolute;width:${1280 * k}px;left:${-x * k}px;top:${-y * k}px"></div>${label}</div>`)
        .join('')}`,
    )
    await sheet.waitForTimeout(150)
    writeFileSync(`${out}/${file}.png`, await sheet.screenshot())
  }
  mkdirSync(out, { recursive: true })
  writeFileSync(`${out}/scene.png`, Buffer.from(moments[0][1], 'base64'))
  await show('hero', [215, 175, 340, 340])
  await show('enemy', [690, 95, 420, 420])
  await show('bar-hero', [295, 140, 200, 70])
  await show('bar-enemy', [800, 170, 200, 110])
  await show('deck', [0, 620, 130, 100])
  await show('discard', [1150, 620, 130, 100])
  console.log(`Pictures in ${out}: scene, hero, enemy, bar-hero, bar-enemy, deck, discard`)
} finally {
  await browser.close()
  await vite.close()
  rmSync(cacheDir, { recursive: true, force: true })
}
process.exit(failed ? 1 : 0)
