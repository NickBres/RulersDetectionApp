import { Crown, ScanText, SlidersHorizontal } from 'lucide-react'

const STEPS = [
  {
    icon: ScanText,
    title: 'Letter detection',
    body: 'A Roboflow object-detection model finds paleo-Hebrew letters on the coin. It keeps detections above 35% confidence and merges boxes that overlap by more than 70%.',
  },
  {
    icon: SlidersHorizontal,
    title: 'You refine',
    body: 'Letters are put in reading order (right to left, top to bottom). You can exclude misreads or raise the confidence filter, and the prediction updates instantly.',
  },
  {
    icon: Crown,
    title: 'Ruler classification',
    body: 'An XGBoost model, running in your browser, scores the count, position and shape of each letter and picks John Hyrcanus I, Judah Aristobulus I or Alexander Jannaeus.',
  },
]

export function HowItWorks() {
  return (
    <section id="how" className="mx-auto mt-24 max-w-5xl scroll-mt-24">
      <h2 className="text-center font-display text-3xl font-semibold tracking-tight text-stone-50">How it works</h2>
      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, body }, i) => (
          <li key={title} className="card p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-bronze-400/10 text-bronze-300">
                <Icon className="size-5" />
              </span>
              <span className="font-display text-sm text-stone-500">0{i + 1}</span>
            </div>
            <h3 className="mt-4 font-semibold text-stone-100">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-400">{body}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
