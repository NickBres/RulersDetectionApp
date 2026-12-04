import { ArrowLeft } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CoinMark } from './components/CoinMark'
import { CoinViewer } from './components/CoinViewer'
import { CropDialog } from './components/CropDialog'
import { DetailsPanel } from './components/DetailsPanel'
import { HowItWorks } from './components/HowItWorks'
import { LettersPanel } from './components/LettersPanel'
import { ResultCard } from './components/ResultCard'
import { UploadHero } from './components/UploadHero'
import { predictProba } from './lib/classifier'
import { DetectError, detectLetters } from './lib/detect'
import { DEMO_COINS, type DemoCoin } from './lib/demos'
import { buildFeatureVector, FEATURE_MIN_CONFIDENCE } from './lib/features'
import { sortHebrew } from './lib/sort'
import type { CoinSource, Detection, DetectionResult } from './lib/types'

interface Analysis {
  source: CoinSource
  file?: File
  /** The uncropped upload, kept so the user can re-crop. */
  original?: File
  aspect: number
  status: 'detecting' | 'ready' | 'error'
  result: DetectionResult | null
  error: string | null
}

const NOT_CONFIGURED =
  'Live detection isn’t set up on this server yet (ROBOFLOW_API_KEY is missing). You can still explore the sample coins.'

function imageAspect(url: string) {
  return new Promise<number>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img.naturalWidth / img.naturalHeight)
    img.onerror = () => reject(new Error('This file could not be read as an image.'))
    img.src = url
  })
}

export default function App() {
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [disabled, setDisabled] = useState<Set<string>>(new Set())
  const [minConfidence, setMinConfidence] = useState(FEATURE_MIN_CONFIDENCE)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [showBoxes, setShowBoxes] = useState(true)
  const [cropping, setCropping] = useState<File | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  const startFresh = (next: Analysis | null) => {
    abortRef.current?.abort()
    setAnalysis((prev) => {
      if (prev?.source.kind === 'upload') URL.revokeObjectURL(prev.source.url)
      return next
    })
    setDisabled(new Set())
    setMinConfidence(FEATURE_MIN_CONFIDENCE)
    setHoveredId(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const runDetection = useCallback(async (file: File) => {
    const controller = new AbortController()
    abortRef.current = controller
    setAnalysis((a) => a && { ...a, status: 'detecting', error: null })
    try {
      const result = await detectLetters(file, controller.signal)
      if (!controller.signal.aborted) setAnalysis((a) => a && { ...a, status: 'ready', result })
    } catch (e) {
      if (controller.signal.aborted) return
      const message = e instanceof DetectError && e.notConfigured ? NOT_CONFIGURED : (e as Error).message
      setAnalysis((a) => a && { ...a, status: 'error', error: message })
    }
  }, [])

  const analyzeFile = useCallback(
    async (file: File, original: File) => {
      const url = URL.createObjectURL(file)
      let aspect: number
      try {
        aspect = await imageAspect(url)
      } catch (e) {
        URL.revokeObjectURL(url)
        alert((e as Error).message)
        return
      }
      startFresh({ source: { kind: 'upload', name: original.name, url }, file, original, aspect, status: 'detecting', result: null, error: null })
      void runDetection(file)
    },
    [runDetection],
  )

  /** New uploads go through the crop step first. */
  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return alert('Please choose an image file.')
    setCropping(file)
  }, [])

  const handleDemo = (demo: DemoCoin) => {
    const { width, height } = demo.result.image
    startFresh({
      source: { kind: 'demo', name: `${demo.label} · sample coin`, url: demo.url },
      aspect: width / height,
      status: 'ready',
      result: demo.result,
      error: null,
    })
  }

  // Paste an image from the clipboard anywhere on the page.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith('image/'))
      if (file) handleFile(file)
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [handleFile])

  const result = analysis?.result ?? null

  const detections: Detection[] = useMemo(() => {
    if (!result) return []
    const withIds = result.predictions.map((p, i) => ({ ...p, id: p.detection_id ?? String(i) }))
    return sortHebrew(withIds, result.image.height)
  }, [result])

  const shown = useMemo(() => detections.filter((d) => d.confidence >= minConfidence), [detections, minConfidence])
  const isActive = useCallback((d: Detection) => d.confidence >= minConfidence && !disabled.has(d.id), [disabled, minConfidence])

  const { features, proba } = useMemo(() => {
    if (!result) return { features: null, proba: null }
    const active = detections.filter(isActive)
    if (active.length === 0) return { features: null, proba: null }
    const features = buildFeatureVector(active, result.image.width, result.image.height)
    return { features, proba: predictProba(features) }
  }, [detections, isActive, result])

  const toggle = (id: string) =>
    setDisabled((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const setAll = (enabled: boolean) => setDisabled(enabled ? new Set() : new Set(shown.map((d) => d.id)))

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <header className="sticky top-0 z-20 border-b border-white/[0.05] bg-ink-950/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <button onClick={() => startFresh(null)} className="flex items-center gap-2.5" aria-label="Home">
            <CoinMark className="size-7 shrink-0 min-[360px]:size-8" />
            <span className="font-display text-base font-semibold tracking-tight whitespace-nowrap text-stone-100 min-[360px]:text-lg">
              Hasmonean <span className="text-gold">Coins</span>
            </span>
          </button>
          {analysis ? (
            <button
              onClick={() => startFresh(null)}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/10 px-3 text-sm whitespace-nowrap min-[360px]:px-4 font-medium text-stone-200 transition hover:bg-white/[0.06]"
            >
              <ArrowLeft className="size-4" /> New coin
            </button>
          ) : (
            <a href="#how" className="shrink-0 text-sm font-medium whitespace-nowrap text-stone-400 transition hover:text-stone-100">
              How it works
            </a>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-20 short:pt-6 sm:px-6 sm:pt-16">
        {!analysis ? (
          <>
            <UploadHero demos={DEMO_COINS} onFile={handleFile} onDemo={handleDemo} />
            <HowItWorks />
          </>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 land:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] land:items-start lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
            <div className="animate-fade-up min-w-0 lg:sticky lg:top-24">
              <CoinViewer
                url={analysis.source.url}
                name={analysis.source.name}
                aspect={analysis.aspect}
                space={result?.image ?? null}
                detections={shown}
                isActive={isActive}
                hoveredId={hoveredId}
                onHover={setHoveredId}
                onToggle={toggle}
                showBoxes={showBoxes}
                onShowBoxesChange={setShowBoxes}
                detecting={analysis.status === 'detecting'}
                onReset={() => startFresh(null)}
                onCrop={analysis.original ? () => setCropping(analysis.original!) : undefined}
              />
            </div>

            <div className="flex min-w-0 flex-col gap-5">
              <ResultCard
                proba={proba}
                detecting={analysis.status === 'detecting'}
                error={analysis.error}
                onRetry={analysis.file && analysis.error !== NOT_CONFIGURED ? () => void runDetection(analysis.file!) : undefined}
              />
              {result && (
                <>
                  <LettersPanel
                    detections={detections}
                    isActive={isActive}
                    disabled={disabled}
                    minConfidence={minConfidence}
                    onMinConfidenceChange={setMinConfidence}
                    hoveredId={hoveredId}
                    onHover={setHoveredId}
                    onToggle={toggle}
                    onSetAll={setAll}
                  />
                  <DetailsPanel features={features} raw={result} />
                </>
              )}
            </div>
          </div>
        )}
      </main>

      {cropping && (
        <CropDialog
          key={`${cropping.name}-${cropping.lastModified}-${cropping.size}`}
          file={cropping}
          onCancel={() => setCropping(null)}
          onDone={(file) => {
            const original = cropping
            setCropping(null)
            void analyzeFile(file, original)
          }}
        />
      )}

      <footer className="border-t border-white/[0.05] px-4 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] text-center text-xs text-stone-600">
        Predictions are estimates from machine-learning models and may be wrong.
      </footer>
    </div>
  )
}
