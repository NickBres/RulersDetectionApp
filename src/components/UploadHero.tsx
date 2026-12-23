import { Camera, ImageUp } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import type { RulerId } from '../lib/classifier'
import type { DemoCoin } from '../lib/demos'
import { SampleStage } from './SampleStage'

interface Props {
  demos: DemoCoin[]
  intro: boolean
  lastDemo: RulerId | null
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

  // The whole page accepts a dropped photo.
  useEffect(() => {
    const over = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return
      e.preventDefault()
      setDragging(true)
    }
    const leave = (e: DragEvent) => {
      if (!e.relatedTarget) setDragging(false)
    }
    const drop = (e: DragEvent) => {
      const files = [...(e.dataTransfer?.files ?? [])]
      if (files.length === 0) return
      e.preventDefault()
      setDragging(false)
      onFile(files.find((f) => f.type.startsWith('image/')) ?? files[0])
    }
    window.addEventListener('dragover', over)
    window.addEventListener('dragleave', leave)
    window.addEventListener('drop', drop)
    return () => {
      window.removeEventListener('dragover', over)
      window.removeEventListener('dragleave', leave)
      window.removeEventListener('drop', drop)
    }
  }, [onFile])

  return (
    <section id="upload" className={`hero wrap ${intro ? 'stagger' : ''}`}>
      <h1 className="hero-title font-medium tracking-[-0.02em] text-balance [grid-area:title]">Hasmonean Coin Identifier</h1>
      <p className="max-w-[41ch] text-[clamp(1.125rem,1.3vw,1.5rem)] leading-[1.4] text-pretty [grid-area:lead] max-[760px]:max-w-none">
        Upload a photo of a Hasmonean coin of the “Priestly” type (Paleo-Hebrew/Double cornucopiae). Our AI identifies the
        Paleo-Hebrew letters on the coin and helps you discover which Hasmonean ruler issued it.
      </p>

      <div className="[grid-area:action]">
        <div className="flex flex-wrap gap-3">
          <button onClick={() => fileInput.current?.click()} className="btn">
            <ImageUp className="size-5" /> Choose image
          </button>
          <button onClick={() => cameraInput.current?.click()} className="btn btn-quiet hidden pointer-coarse:inline-flex">
            <Camera className="size-5" /> Take photo
          </button>
        </div>
        <p className="mt-3 text-base text-muted">
          <span className="pointer-coarse:hidden">Or drop or paste one here. </span>A sharp, well-lit close-up works best.
        </p>
        <input ref={fileInput} type="file" accept="image/*" className="hidden" onChange={pick} />
        <input ref={cameraInput} type="file" accept="image/*" capture="environment" className="hidden" onChange={pick} />
      </div>

      <SampleStage demos={demos} intro={intro} lastDemo={lastDemo} onOpen={onDemo} />

      <div
        aria-hidden={!dragging}
        className={`pointer-events-none fixed inset-0 z-40 grid place-items-center bg-mark text-center text-[clamp(2.5rem,7vw,7rem)] leading-none font-medium tracking-tight text-on-mark transition duration-300 ${dragging ? '' : 'scale-105 opacity-0'}`}
        style={{ animation: 'none' }}
      >
        Drop the photo
      </div>
    </section>
  )
}
