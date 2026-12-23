import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { flushSync } from 'react-dom'

export const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'

/** Apply a state update inside a view transition where supported, or right away where not. */
export function withTransition(update: () => void) {
  if (!document.startViewTransition) return update()
  const transition = document.startViewTransition(() => flushSync(update))
  // Rejects when a newer transition takes over, which is fine.
  transition.ready.catch(() => {})
}

/** A number that eases from its previous value (0 at first) to the target. */
export function useTween(target: number, duration = 700) {
  const [value, setValue] = useState(0)
  const current = useRef(0)
  useEffect(() => {
    const from = current.current
    const start = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min(Math.max((now - start) / duration, 0), 1)
      current.current = from + (target - from) * (1 - (1 - t) ** 3)
      setValue(current.current)
      if (t < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [target, duration])
  return value
}

/** Slide a list's children to their new places when `order` changes. */
export function useFlip(list: RefObject<HTMLElement | null>, order: string) {
  const tops = useRef(new Map<Element, number>())
  useLayoutEffect(() => {
    const next = new Map<Element, number>()
    for (const el of list.current?.children ?? []) {
      const top = (el as HTMLElement).offsetTop
      const moved = (tops.current.get(el) ?? top) - top
      if (moved) {
        el.animate([{ transform: `translateY(${moved}px)` }, { transform: 'none' }], { duration: 400, easing: EASE })
      }
      next.set(el, top)
    }
    tops.current = next
  }, [list, order])
}

/**
 * Lift letters off the coin and set them down in their rows. Elements on both sides are paired by
 * their `data-letter` value. Returns the animations so the caller can cancel them.
 */
export function liftLetters(coin: Element, rows: Element, delay: number) {
  const centre = (el: Element) => {
    const box = el.getBoundingClientRect()
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
  }
  const from = new Map([...coin.querySelectorAll('[data-letter]')].map((el) => [el.getAttribute('data-letter'), centre(el)]))
  const animations: Animation[] = []
  rows.querySelectorAll('[data-letter]').forEach((tile, i) => {
    const start = from.get(tile.getAttribute('data-letter'))
    if (!start) return
    const end = centre(tile)
    const onCoin = `translate(${start.x - end.x}px, ${start.y - end.y}px)`
    animations.push(
      tile.animate(
        [
          { transform: `${onCoin} scale(0.8)`, opacity: 0 },
          { transform: onCoin, opacity: 1, offset: 0.25 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 850, delay: delay + i * 45, easing: EASE, fill: 'backwards' },
      ),
    )
  })
  return animations
}
