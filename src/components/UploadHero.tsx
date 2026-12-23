import { Camera, ImageUp } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import type { DemoCoin } from '../lib/demos'
import { tiltHandlers } from '../lib/motion'
import { RULERS } from '../lib/rulers'
import { Reveal } from './Reveal'

const PARTNERS = [
  { name: 'Ariel University', mark: '/logos/ariel-mark.webp' },
  { name: 'Israel Antiquities Authority', mark: '/logos/iaa-mark.webp' },
]

interface Props {
  demos: DemoCoin[]
  intro: boolean
  lastDemo: string | null
  onFile: (file: File) => void
  onDemo: (demo: DemoCoin) => void
}

export function UploadHero({ demos, intro, lastDemo, onFile, onDemo }: Props) {
  const fileInput = useRef<HTMLInputElement>(null)
  const cameraInput = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) onFile(file)
    e.target.value = ''
  }
  const drop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = [...e.dataTransfer.files].find((f) => f.type.startsWith('image/'))
    if (file) onFile(file)
  }

  return (
    <section id="upload" className={`mx-auto scroll-mt-8 flex max-w-3xl flex-col items-center text-center ${intro ? 'stagger' : ''}`}>
      <ul className="mb-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        {PARTNERS.map(({ name, mark }) => (
          <li key={name} className="flex items-center gap-2.5 text-sm font-medium text-stone-300">
            <span className="grid size-9 place-items-center rounded-lg bg-[#f5f5f4] p-1.5 shadow-[0_0_0_1px_rgb(28_20_16/0.08)]">
              <img src={mark} alt="" className="max-h-full max-w-full" />
            </span>
            {name}
          </li>
        ))}
      </ul>
      <h1 className="font-display text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">
        Hasmonean <span className="text-gold">Coin Identifier</span>
      </h1>
      <p className="mt-4 max-w-2xl text-base text-pretty text-stone-400 sm:text-lg">
        Upload a photo of a Hasmonean coin of the “Priestly” type (Paleo-Hebrew/Double cornucopiae). Our AI identifies the
        Paleo-Hebrew letters on the coin and helps you discover which Hasmonean ruler issued it.
      </p>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
        className={`card group/drop mt-10 w-full p-2 transition duration-300 ${dragging ? 'scale-[1.02] border-bronze-400/60 bg-bronze-400/10' : ''}`}
      >
        <div className="flex flex-col items-center gap-5 rounded-[1.25rem] border border-dashed border-white/15 px-6 py-10 sm:py-14">
          <div
            className={`grid size-14 place-items-center rounded-2xl bg-gradient-to-b from-bronze-300 to-bronze-500 text-ink-950 shadow-[0_10px_30px_-8px] shadow-bronze-400/50 transition duration-300 group-hover/drop:-translate-y-1 ${dragging ? '-translate-y-2 scale-110' : ''}`}
          >
            <ImageUp className="size-6" />
          </div>
          <div>
            <p className="font-medium text-stone-100">
              <span className="pointer-coarse:hidden">Drop an image here, paste it, or</span>
              <span className="hidden pointer-coarse:inline">Take a photo or choose one from your library</span>
            </p>
            <p className="mt-1 text-sm text-stone-500">JPG, PNG or WebP · a sharp, well-lit close-up works best</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => fileInput.current?.click()}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-stone-100 px-5 text-sm font-semibold text-ink-950 transition hover:bg-white active:scale-95"
            >
              <ImageUp className="size-4" /> Choose image
            </button>
            <button
              onClick={() => cameraInput.current?.click()}
              className="hidden h-11 items-center gap-2 rounded-full border border-white/15 px-5 text-sm font-semibold text-stone-100 transition active:scale-95 pointer-coarse:inline-flex"
            >
              <Camera className="size-4" /> Take photo
            </button>
          </div>
          <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={pick} />
          <input ref={cameraInput} type="file" accept="image/*" capture="environment" className="hidden" onChange={pick} />
        </div>
      </div>

      <Reveal id="rulers" animate={intro} className="mt-10 w-full scroll-mt-10">
        <h2 className="font-display text-xl font-semibold tracking-tight text-stone-100">Rulers it can identify</h2>
        <p className="mt-1 mb-5 text-sm text-stone-400">Select a ruler to try a sample coin.</p>
        <div className="grid grid-cols-3 gap-3 sm:gap-5">
          {demos.map((demo) => (
            <button
              key={demo.id}
              onClick={() => onDemo(demo)}
              {...tiltHandlers}
              className="group card flex flex-col items-center gap-3 p-3 transition duration-300 hover:-translate-y-1 hover:border-bronze-400/40 active:scale-[0.96] sm:p-5"
            >
              <span className="coin-tilt relative block w-full">
                <img
                  src={demo.url}
                  alt=""
                  className="aspect-square w-full rounded-full object-cover shadow-(--coin-shadow)"
                  style={{ viewTransitionName: demo.id === lastDemo ? 'coin' : undefined }}
                />
                <span className="coin-glint pointer-events-none absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
              </span>
              <span>
                <span className="block text-xs font-medium text-stone-200 group-hover:text-bronze-300 sm:text-sm">
                  {RULERS[demo.id].name}
                </span>
                <span className="mt-0.5 block text-xs text-stone-500">{RULERS[demo.id].reign}</span>
              </span>
            </button>
          ))}
        </div>
      </Reveal>
    </section>
  )
}
