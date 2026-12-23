import { useMemo, type ReactNode } from 'react'
import { predictProba, type RulerId } from '../lib/classifier'
import type { DemoCoin } from '../lib/demos'
import { buildFeatureVector, FEATURE_MIN_CONFIDENCE } from '../lib/features'
import { letterInfo } from '../lib/letters'
import { RULERS } from '../lib/rulers'
import { readingRows } from '../lib/sort'
import { LetterBoxes } from './LetterBoxes'
import { Reveal } from './Reveal'

/** Each step is shown with what the app really produces for one sample coin. */
export function HowItWorks({ intro, demo }: { intro: boolean; demo: DemoCoin }) {
  const { rows, proba } = useMemo(() => {
    const { predictions, image } = demo.result
    const letters = predictions
      .map((p, i) => ({ ...p, id: String(i) }))
      .filter((p) => p.confidence >= FEATURE_MIN_CONFIDENCE)
    return { rows: readingRows(letters), proba: predictProba(buildFeatureVector(letters, image.width, image.height)) }
  }, [demo])
  const row = rows.reduce((a, b) => (b.length > a.length ? b : a))
  const weakest = row.reduce((a, b) => (b.confidence < a.confidence ? b : a))
  const ranked = (Object.keys(proba) as RulerId[]).sort((a, b) => proba[b] - proba[a])

  return (
    <section id="how" className="bg-band transition-colors">
      <div className="wrap py-[clamp(4rem,8vw,9rem)]">
        <Reveal animate={intro}>
          <h2 className="text-[clamp(2.25rem,5vw,6rem)] leading-none font-medium tracking-[-0.02em]">How it works</h2>
          <p className="mt-4 text-[clamp(1.0625rem,1.2vw,1.375rem)] text-muted">Shown on a sample coin of {RULERS[demo.id].name}.</p>
        </Reveal>
        <ol className="mt-[clamp(2.5rem,5vw,6rem)] space-y-[clamp(3rem,6vw,7rem)]">
          <Step
            intro={intro}
            title="Letter detection"
            body="A Roboflow object-detection model finds paleo-Hebrew letters on the coin. It keeps detections above 35% confidence and merges boxes that overlap by more than 70%."
          >
            <div className="relative aspect-[2/1] overflow-hidden rounded-md">
              <div className="absolute top-1/2 left-1/2 aspect-square w-[118%] -translate-1/2">
                <img src={demo.url} alt="" className="size-full object-contain" loading="lazy" />
                <LetterBoxes rows={rows} image={demo.result.image} outlined />
              </div>
            </div>
          </Step>
          <Step
            intro={intro}
            title="You refine"
            body="Letters are laid out in the rows of the coin, read right to left. You can exclude misreads or raise the confidence filter, and the prediction updates instantly."
          >
            <div dir="rtl" className="flex justify-end gap-1.5">
              {row.map((p) => (
                <span
                  key={p.id}
                  className={`flex aspect-[1/1.2] min-w-0 flex-[0_1_5.5rem] flex-col items-center justify-center gap-1.5 rounded-md ${p === weakest ? 'border-2 border-dashed border-muted text-muted' : 'bg-tile'}`}
                >
                  <span lang="he" className={`font-hebrew text-[clamp(1.35rem,2.6vw,3rem)] leading-none font-semibold ${p === weakest ? 'line-through' : ''}`}>
                    {letterInfo(p.class).glyph}
                  </span>
                  <span className="text-sm leading-none text-muted tabular-nums">{Math.round(p.confidence * 100)}</span>
                </span>
              ))}
            </div>
          </Step>
          <Step
            intro={intro}
            title="Ruler classification"
            body="An XGBoost model, running in your browser, scores the count, position and shape of each letter and picks John Hyrcanus I, Judah Aristobulus I or Alexander Jannaeus."
          >
            <div className="space-y-4">
              {ranked.map((id, i) => (
                <div key={id}>
                  <p className={`flex justify-between text-lg ${i === 0 ? 'font-semibold' : 'text-muted'}`}>
                    {RULERS[id].name} <span className="tabular-nums">{(proba[id] * 100).toFixed(1)}%</span>
                  </p>
                  <div className="mt-1.5 h-2.5 bg-tile">
                    <div className={`h-full ${i === 0 ? 'bg-mark' : 'bg-muted'}`} style={{ width: `${proba[id] * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Step>
        </ol>
      </div>
    </section>
  )
}

function Step({ intro, title, body, children }: { intro: boolean; title: string; body: string; children: ReactNode }) {
  return (
    <Reveal
      as="li"
      animate={intro}
      className="grid items-center gap-x-[clamp(2rem,6vw,8rem)] gap-y-6 min-[761px]:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
    >
      <div>
        <h3 className="text-[clamp(1.5rem,2.4vw,2.75rem)] leading-tight font-semibold tracking-tight">{title}</h3>
        <p className="mt-3 max-w-[46ch] text-[clamp(1.0625rem,1.2vw,1.375rem)] leading-normal text-pretty text-muted">{body}</p>
      </div>
      <div aria-hidden className="max-w-[36rem]">{children}</div>
    </Reveal>
  )
}
