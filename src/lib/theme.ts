import { flushSync } from 'react-dom'
import { useEffect, useState } from 'react'
import { EASE } from './motion'

export type Theme = 'light' | 'dark'

// The script in index.html applies the first theme before paint. Keep the key and colours in sync with it.
const KEY = 'theme'
const BROWSER_BAR: Record<Theme, string> = { light: '#f1efeb', dark: '#1b1612' }

const saved = () => {
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null // storage blocked
  }
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BROWSER_BAR[theme])
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'))

  // Follow the system until the visitor picks a theme.
  useEffect(() => {
    const query = matchMedia('(prefers-color-scheme: light)')
    const onChange = () => {
      if (saved()) return
      const next = query.matches ? 'light' : 'dark'
      apply(next)
      setTheme(next)
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  /** Switch theme, revealing the new one in a circle that grows from the button. */
  const toggle = (button: HTMLElement) => {
    const next = theme === 'light' ? 'dark' : 'light'
    try {
      localStorage.setItem(KEY, next)
    } catch {
      // storage blocked: the choice lasts until reload
    }
    const update = () => {
      apply(next)
      setTheme(next)
    }
    if (!document.startViewTransition) return update()

    const box = button.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    const root = document.documentElement
    root.dataset.switching = ''
    const transition = document.startViewTransition(() => flushSync(update))
    transition.ready
      .then(() =>
        root.animate(
          { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 500, easing: EASE, pseudoElement: '::view-transition-new(root)' },
        ),
      )
      .catch(() => {})
    void transition.finished.finally(() => delete root.dataset.switching)
  }

  return { theme, toggle }
}
