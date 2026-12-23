import { Check, Loader2, RotateCw, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import Cropper, { type Area } from 'react-easy-crop'
import { cropImage } from '../lib/crop'

interface Props {
  file: File
  onCancel: () => void
  /** Called with the cropped image, or the original file if the user skips cropping. */
  onDone: (file: File) => void
}

export function CropDialog({ file, onCancel, onDone }: Props) {
  const [url] = useState(() => URL.createObjectURL(file))
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [area, setArea] = useState<Area | null>(null)
  const [busy, setBusy] = useState(false)

  // Lock page scroll and allow Escape to cancel while the dialog is open.
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onCancel])

  const confirm = async () => {
    if (!area) return
    setBusy(true)
    try {
      onDone(await cropImage(file, area, rotation, file.name))
    } catch {
      setBusy(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Crop the coin"
      className="animate-fade-up fixed inset-0 z-50 flex flex-col bg-ink-950 short:grid short:grid-cols-[minmax(0,1fr)_17rem] short:grid-rows-[auto_minmax(0,1fr)] short:pr-[env(safe-area-inset-right)] short:pl-[env(safe-area-inset-left)]"
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 short:col-start-2 short:row-start-1 sm:px-6">
        <button
          onClick={onCancel}
          aria-label="Cancel"
          className="grid size-10 place-items-center rounded-full text-stone-400 hover:bg-white/[0.06] hover:text-stone-100"
        >
          <X className="size-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-lg font-semibold text-stone-50">Crop the coin</p>
          <p className="text-xs text-stone-500">Fit the coin inside the circle</p>
        </div>
        <button
          onClick={() => setRotation((r) => (r + 90) % 360)}
          aria-label="Rotate 90°"
          className="grid size-10 place-items-center rounded-full text-stone-400 hover:bg-white/[0.06] hover:text-stone-100"
        >
          <RotateCw className="size-5" />
        </button>
      </div>

      <div className="relative min-h-0 flex-1 short:col-start-1 short:row-span-2 short:row-start-1">
        <Cropper
          image={url}
          crop={crop}
          zoom={zoom}
          rotation={rotation}
          aspect={1}
          cropShape="round"
          showGrid={false}
          maxZoom={6}
          // Revoking on unmount would kill the URL during a StrictMode remount, before the photo loads.
          onMediaLoaded={() => URL.revokeObjectURL(url)}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, px) => setArea(px)}
          style={{
            containerStyle: { background: 'transparent' },
            cropAreaStyle: { border: '2px solid var(--color-bronze-300)', color: 'color-mix(in srgb, var(--color-ink-950) 75%, transparent)' },
          }}
        />
      </div>

      <div className="mx-auto w-full max-w-md px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] short:col-start-2 short:row-start-2 short:self-end">
        <label htmlFor="zoom" className="sr-only">
          Zoom
        </label>
        <input
          id="zoom"
          type="range"
          min={1}
          max={6}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
        />
        <p className="mt-2 text-center text-xs text-stone-500">
          <span className="pointer-coarse:hidden">Drag to move · scroll or slide to zoom</span>
          <span className="hidden pointer-coarse:inline">Drag to move · pinch to zoom</span>
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 short:grid-cols-1">
          <button
            onClick={() => onDone(file)}
            disabled={busy}
            className="h-12 rounded-full border border-white/15 text-sm font-semibold text-stone-200 transition hover:bg-white/[0.06] active:scale-95"
          >
            Use full image
          </button>
          <button
            onClick={confirm}
            disabled={busy || !area}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-bronze-300 to-bronze-500 text-sm font-semibold text-ink-950 transition active:scale-95 disabled:opacity-60"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Crop & analyze
          </button>
        </div>
      </div>
    </div>
  )
}
