import { Menu, Moon, Sun, X, type LucideIcon } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTheme } from '../lib/theme'

export interface MenuItem {
  label: string
  icon: LucideIcon
  /** Id of the section to scroll to, or an action to run. */
  to: string | (() => void)
}

export function FloatingMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const { theme, toggle } = useTheme()

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      trigger.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const go = (to: MenuItem['to']) => {
    setOpen(false)
    if (typeof to === 'function') to()
    else document.getElementById(to)?.scrollIntoView({ behavior: 'smooth' })
  }

  const rowCount = items.length + 1
  const row = (index: number, icon: ReactNode, label: string, onClick: (button: HTMLElement) => void) => (
    <li
      key={label}
      className={`transition duration-300 ${open ? '' : 'translate-y-2 opacity-0'}`}
      // The row nearest the button moves first.
      style={{ transitionDelay: open ? `${(rowCount - 1 - index) * 35}ms` : '0ms' }}
    >
      <button
        onClick={(e) => onClick(e.currentTarget)}
        className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-medium text-stone-200 transition hover:bg-white/[0.07] hover:text-stone-50 active:scale-[0.97]"
      >
        {icon}
        {label}
      </button>
    </li>
  )
  const iconClass = 'size-[18px] shrink-0 text-bronze-300'

  return (
    <nav
      ref={root}
      aria-label="Quick navigation"
      className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6"
    >
      <ul
        id="quick-menu"
        inert={!open}
        className={`max-h-[calc(100dvh-7rem)] w-52 origin-bottom-right overflow-y-auto rounded-2xl border border-white/10 bg-ink-900 p-1.5 shadow-2xl shadow-black/40 transition duration-300 ${
          open ? '' : 'pointer-events-none scale-75 opacity-0'
        }`}
      >
        {items.map(({ label, icon: Icon, to }, i) => row(i, <Icon className={iconClass} />, label, () => go(to)))}
        {row(
          items.length,
          theme === 'light' ? <Moon className={iconClass} /> : <Sun className={iconClass} />,
          theme === 'light' ? 'Dark theme' : 'Light theme',
          toggle,
        )}
      </ul>
      <button
        ref={trigger}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="quick-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        className="relative grid size-14 place-items-center rounded-full bg-gradient-to-b from-bronze-300 to-bronze-500 text-ink-950 shadow-lg shadow-black/30 transition duration-300 hover:scale-105 active:scale-90"
      >
        <Menu className={`absolute size-6 transition duration-300 ${open ? 'scale-50 rotate-90 opacity-0' : ''}`} />
        <X className={`absolute size-6 transition duration-300 ${open ? '' : 'scale-50 -rotate-90 opacity-0'}`} />
      </button>
    </nav>
  )
}
