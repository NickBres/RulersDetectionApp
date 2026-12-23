import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type RefObject } from 'react'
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

/** Tilt an element's `.coin-tilt` child toward the mouse. Touch gets a press effect in CSS instead. */
export const tiltHandlers = {
  onPointerMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - box.left) / box.width
    const y = (e.clientY - box.top) / box.height
    const { style } = e.currentTarget
    style.setProperty('--tilt-x', `${(0.5 - y) * 28}deg`)
    style.setProperty('--tilt-y', `${(x - 0.5) * 28}deg`)
    style.setProperty('--glint-x', `${x * 100}%`)
    style.setProperty('--glint-y', `${y * 100}%`)
  },
  onPointerLeave(e: PointerEvent<HTMLElement>) {
    e.currentTarget.style.removeProperty('--tilt-x')
    e.currentTarget.style.removeProperty('--tilt-y')
  },
}
