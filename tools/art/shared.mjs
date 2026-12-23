import { chromium } from 'playwright-core'

/** Uses the Chrome or Edge that is already installed. */
export async function openBrowser() {
  const args = ['--enable-unsafe-swiftshader']
  return chromium.launch({ channel: 'chrome', args }).catch(() => chromium.launch({ channel: 'msedge', args }))
}
