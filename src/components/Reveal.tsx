import { useEffect, useRef, useState, type ReactNode } from 'react'

interface Props {
  as?: 'div' | 'li'
  id?: string
  /** Animate in when scrolled into view. When false, the content is simply there. */
  animate: boolean
  /** Milliseconds, to stagger neighbours. */
  delay?: number
  className?: string
  children: ReactNode
}

export function Reveal({ as: Tag = 'div', id, animate, delay = 0, className = '', children }: Props) {
  const ref = useRef<HTMLElement | null>(null)
  const [shown, setShown] = useState(!animate)

  useEffect(() => {
    if (shown || !ref.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setShown(true)
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [shown])

  return (
    <Tag
      ref={(el: HTMLElement | null) => {
        ref.current = el
      }}
      id={id}
      data-shown={shown}
      className={`reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  )
}
