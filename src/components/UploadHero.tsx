import { Camera, ImageUp, Sparkles } from 'lucide-react'
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import type { DemoCoin } from '../lib/demos'

interface Props {
  demos: DemoCoin[]
  onFile: (file: File) => void
  onDemo: (demo: DemoCoin) => void
}

export function UploadHero({ demos, onFile, onDemo }: Props) {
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
    <section className="animate-fade-up mx-auto flex max-w-3xl flex-col items-center text-center">
      <span className="mb-5 inline-flex items-center gap-1.5 rounded-full border border-bronze-400/20 bg-bronze-400/10 px-3 py-1 text-xs font-medium tracking-wide text-bronze-300">
        <Sparkles className="size-3.5" /> Paleo-Hebrew letter recognition
      </span>
      <h1 className="font-display text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl">
        Who struck <span className="text-gold italic">this coin?</span>
      </h1>
      <p className="mt-4 max-w-xl text-base text-pretty text-stone-400 sm:text-lg">
        Upload a photo of a Hasmonean bronze. We find the letters of its inscription and suggest which ruler issued it.
      </p>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
        className={`card mt-10 w-full p-2 transition ${dragging ? 'scale-[1.01] border-bronze-400/60 bg-bronze-400/5' : ''}`}
      >
        <div className="flex flex-col items-center gap-5 rounded-[1.25rem] border border-dashed border-white/10 px-6 py-10 sm:py-14">
          <div className="grid size-14 place-items-center rounded-2xl bg-gradient-to-b from-bronze-300 to-bronze-500 text-ink-950 shadow-[0_10px_30px_-8px] shadow-bronze-400/50">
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

      <div className="mt-10 w-full">
        <p className="mb-4 text-xs font-medium tracking-[0.2em] text-stone-500 uppercase">Or try a sample coin</p>
        <div className="grid grid-cols-3 gap-3 sm:gap-5">
          {demos.map((demo, i) => (
            <button
              key={demo.id}
              onClick={() => onDemo(demo)}
              style={{ animationDelay: `${150 + i * 80}ms` }}
              className="group card animate-fade-up flex flex-col items-center gap-3 p-3 transition hover:-translate-y-1 hover:border-bronze-400/30 sm:p-5"
            >
              <img
                src={demo.url}
                alt=""
                loading="lazy"
                className="aspect-square w-full rounded-full object-cover shadow-[0_15px_35px_-10px_rgb(0_0_0/0.8)] transition duration-500 group-hover:rotate-6"
              />
              <span className="text-xs font-medium text-stone-400 group-hover:text-bronze-300 sm:text-sm">{demo.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
