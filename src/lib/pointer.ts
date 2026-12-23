import { useRef, type PointerEvent } from 'react'

/**
 * Pointer behaviour shared by letters on the coin and in the rows. A mouse highlights by hovering
 * and selects by clicking. Touch cannot hover, so the first tap highlights and the next one selects.
 * Without `onSelect`, the second tap removes the highlight.
 */
export function useLetterPointer(hot: string | null, onHot: (id: string | null) => void, onSelect?: (id: string) => void) {
  /** Set while a touch is in progress: was the letter already highlighted when it began? */
  const touch = useRef<{ wasHot: boolean } | null>(null)
  return (id: string) => ({
    onPointerEnter: (e: PointerEvent) => {
      if (e.pointerType === 'mouse') onHot(id)
    },
    onPointerLeave: (e: PointerEvent) => {
      if (e.pointerType === 'mouse') onHot(null)
    },
    onPointerDown: (e: PointerEvent) => {
      touch.current = e.pointerType === 'mouse' ? null : { wasHot: hot === id }
    },
    onClick: () => {
      const tap = touch.current
      touch.current = null
      if (tap && !tap.wasHot) onHot(id)
      else if (onSelect) onSelect(id)
      else if (tap) onHot(null)
    },
  })
}
