/** Remembers a volume from 0 to 1 between visits. */
export function storedVolume(key: string, initial: number) {
  const saved = Number(localStorage.getItem(key) ?? initial)
  let value = saved >= 0 && saved <= 1 ? saved : initial
  return {
    get: () => value,
    set: (next: number) => {
      value = next
      localStorage.setItem(key, String(next))
    },
  }
}
