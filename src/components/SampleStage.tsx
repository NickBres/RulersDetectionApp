import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { RulerId } from '../lib/classifier'
import type { DemoCoin } from '../lib/demos'
import { letterInfo } from '../lib/letters'
import { liftLetters } from '../lib/motion'
import { RULERS } from '../lib/rulers'
import { readingRows } from '../lib/sort'
import { LetterBoxes } from './LetterBoxes'

interface Props {
  demos: DemoCoin[]
  intro: boolean
  /** The sample the visitor last opened, shown again when they come back. */
  lastDemo: RulerId | null
  onOpen: (demo: DemoCoin) => void
}

/** Shows what the app does: letters leave a sample coin, form its rows, and point to a ruler. */
export function SampleStage({ demos, intro, lastDemo, onOpen }: Props) {
  const [id, setId] = useState<RulerId>(lastDemo ?? 'yehuda_aristobulus')
  const [hot, setHot] = useState<string | null>(null)
  /** The first reading waits until the letters are on screen, which on phones is after a scroll. */
  const [seen, setSeen] = useState(!intro)
  /** The first ruler lights up only once its letters have been read. */
  const [named, setNamed] = useState(!intro)
  const animate = useRef(intro)
  const coin = useRef<HTMLDivElement>(null)
  const letters = useRef<HTMLDivElement>(null)

  const demo = demos.find((d) => d.id === id)!
  const rows = useMemo(() => readingRows(demo.result.predictions.map((p, i) => ({ ...p, id: String(i) }))), [demo])

  useEffect(() => {
    if (seen || !letters.current) return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setSeen(true), { threshold: 0.3 })
    observer.observe(letters.current)
    return () => observer.disconnect()
  }, [seen])

  useLayoutEffect(() => {
    if (!seen || !animate.current) return
    const animations = liftLetters(coin.current!, letters.current!, 250)
    const timer = setTimeout(() => setNamed(true), 1800)
    return () => {
      animations.forEach((a) => a.cancel())
      clearTimeout(timer)
    }
  }, [seen, id])

  const select = (next: RulerId) => {
    animate.current = true
    setHot(null)
    setNamed(true)
    setId(next)
  }

  return (
    <div className="stage [grid-area:stage]">
      <div
        ref={coin}
        className="stage-coin relative aspect-square justify-self-center [grid-area:coin]"
        onPointerLeave={() => setHot(null)}
      >
        {demos.map((d) => (
          <img
            key={d.id}
            src={d.url}
            alt={d.id === id ? `Sample coin of ${RULERS[d.id].name}` : ''}
            draggable={false}
            className={`absolute inset-0 size-full object-contain transition duration-500 ${d.id === id ? '' : 'scale-90 -rotate-30 opacity-0'}`}
            style={{ viewTransitionName: d.id === id && d.id === lastDemo ? 'coin' : undefined }}
          />
        ))}
        <LetterBoxes rows={rows} image={demo.result.image} hot={hot} onHot={setHot} />
      </div>

      <div
        ref={letters}
        dir="rtl"
        role="img"
        aria-label={`The ${rows.flat().length} letters read on this coin, in the same rows`}
        className={`space-y-1.5 [grid-area:letters] ${seen ? '' : 'opacity-0'}`}
        onPointerLeave={() => setHot(null)}
      >
        {rows.map((row) => (
          <div key={row[0].id} className="flex justify-center gap-1.5">
            {row.map((p) => (
              <span
                key={`${id}-${p.id}`}
                data-letter={p.id}
                lang="he"
                onPointerEnter={() => setHot(p.id)}
                className={`grid aspect-[1/1.08] min-w-0 flex-[0_1_3.5rem] place-items-center rounded-md font-hebrew text-[clamp(1.35rem,2.1vw,2.25rem)] leading-none font-semibold transition-colors ${hot === p.id ? 'bg-hot text-on-hot' : 'bg-tile'}`}
              >
                {letterInfo(p.class).glyph}
              </span>
            ))}
          </div>
        ))}
      </div>

      <div id="rulers" role="group" aria-labelledby="rulers-title" className="scroll-mt-8 self-end [grid-area:rulers] max-[760px]:self-auto">
        <h2 id="rulers-title" className="text-[1.0625rem] text-muted">
          Rulers it can identify
        </h2>
        <div className="mt-2 flex flex-col items-start gap-0.5 max-[760px]:flex-row max-[760px]:gap-1.5">
          {demos.map(({ id: ruler }) => {
            const on = ruler === id
            return (
              <button
                key={ruler}
                onClick={() => select(ruler)}
                aria-pressed={on}
                className={`-mx-3 rounded-md px-3 py-2 text-left transition duration-300 active:scale-[0.97] max-[760px]:mx-0 max-[760px]:flex-1 max-[760px]:self-stretch max-[760px]:px-2.5 max-[380px]:px-1 ${on ? 'max-[760px]:bg-tile' : ''} ${on && named ? '' : 'text-muted hover:text-ink'}`}
              >
                <span
                  className={`block text-[clamp(1.35rem,2.35vw,2.75rem)] leading-[1.05] font-semibold tracking-tight max-[760px]:text-base ${on && named ? 'text-mark max-[760px]:text-ink' : ''}`}
                >
                  {RULERS[ruler].name.replace(/ I$/, '\u00a0I')}
                </span>
                <span className="mt-1 block text-base whitespace-nowrap max-[760px]:text-[0.9375rem] max-[380px]:text-sm">{RULERS[ruler].reign}</span>
              </button>
            )
          })}
        </div>
      </div>

      <button onClick={() => onOpen(demo)} className="btn btn-quiet self-start justify-self-start [grid-area:open] max-[760px]:justify-self-center">
        See full analysis
      </button>
    </div>
  )
}
