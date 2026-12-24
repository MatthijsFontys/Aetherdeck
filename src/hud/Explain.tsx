import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { explain } from '../combat/words'

const GAP = 14
const WIDTH = 214

/**
 * Explains the words of whatever you point at, next to it. There is only one, on top of everything,
 * so that lists that scroll cannot cut it off. Anything with `data-explain` gets one.
 */
export function Explain({ has }: { has: Parameters<typeof explain>[1] }) {
  const [target, setTarget] = useState<HTMLElement | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const words = target ? explain(target.dataset.explain!, has) : []

  useEffect(() => {
    const look = ({ type, target }: Event) => {
      const found = (target as Element).closest?.<HTMLElement>('[data-explain]') ?? null
      if (type === 'pointerover' || (target as Element).matches(':focus-visible')) setTarget(found)
    }
    const stop = () => setTarget(null)
    document.addEventListener('pointerover', look)
    document.addEventListener('focusin', look)
    document.documentElement.addEventListener('pointerleave', stop)
    return () => {
      document.removeEventListener('pointerover', look)
      document.removeEventListener('focusin', look)
      document.documentElement.removeEventListener('pointerleave', stop)
    }
  }, [])

  // Cards grow and move while you point at them, so it follows them.
  useLayoutEffect(() => {
    if (!target) return
    let frame = 0
    const follow = () => {
      const slot = target.closest('.card-slot')
      if (!target.isConnected || (slot && !slot.classList.contains('hand'))) return setTarget(null)
      frame = requestAnimationFrame(follow)
      if (!box.current) return
      const stage = document.getElementById('stage')!.getBoundingClientRect()
      const scale = stage.width / 1280
      const { left, right, top, bottom } = target.getBoundingClientRect()
      const x = (right - stage.left) / scale + GAP
      const fits = x + WIDTH < 1274
      const height = box.current.offsetHeight
      // Below the ring of big masteries is their own text, so there it goes up.
      const y = target.closest('.ring') ? (bottom - stage.top) / scale - height : Math.min((top - stage.top) / scale, 712 - height)
      box.current.style.translate = `${fits ? x : (left - stage.left) / scale - GAP - WIDTH}px ${Math.max(8, y)}px`
    }
    follow()
    return () => cancelAnimationFrame(frame)
  }, [target])

  if (!words.length) return null
  return (
    <div className="explain" key={target!.dataset.explain} ref={box} style={{ width: WIDTH }} role="status">
      {words.map(({ word, text }) => (
        <p key={word}>
          <b>{word}</b>
          {text}
        </p>
      ))}
    </div>
  )
}
