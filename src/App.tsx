import { ArrowLeft, Coins, Crown, Info, Languages, ScanText, Upload } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { About } from './components/About'
import { CoinViewer } from './components/CoinViewer'
import { CropDialog } from './components/CropDialog'
import { DetailsPanel } from './components/DetailsPanel'
import { FloatingMenu, type MenuItem } from './components/FloatingMenu'
import { HowItWorks } from './components/HowItWorks'
import { LettersPanel } from './components/LettersPanel'
import { ResultCard } from './components/ResultCard'
import { UploadHero } from './components/UploadHero'
import { predictProba } from './lib/classifier'
import { DetectError, detectLetters } from './lib/detect'
import { DEMO_COINS, type DemoCoin } from './lib/demos'
import { buildFeatureVector, FEATURE_MIN_CONFIDENCE } from './lib/features'
import { withTransition } from './lib/motion'
import { RULERS } from './lib/rulers'
import { readingRows } from './lib/sort'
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

const HOME_MENU: MenuItem[] = [
  { label: 'Upload a coin', icon: Upload, to: 'upload' },
  { label: 'Rulers', icon: Crown, to: 'rulers' },
  { label: 'How it works', icon: ScanText, to: 'how' },
  { label: 'About the project', icon: Info, to: 'about' },
]

export default function App() {
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [disabled, setDisabled] = useState<Set<string>>(new Set())
  const [minConfidence, setMinConfidence] = useState(FEATURE_MIN_CONFIDENCE)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  /** Last letter pointed at or tapped, so touch users still see its details. */
  const [lastId, setLastId] = useState<string | null>(null)
  const [showBoxes, setShowBoxes] = useState(true)
  const [cropping, setCropping] = useState<File | null>(null)
  /** The sample whose coin travels to and from the result. */
  const [lastDemo, setLastDemo] = useState<string | null>(null)
  /** Entrance animations play on the first visit to the home screen only. */
  const [intro, setIntro] = useState(true)
  /** Letters appear one by one when a result arrives, and at once after that. */
  const [settled, setSettled] = useState(false)
  const homeScroll = useRef(0)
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
    setLastId(null)
    setSettled(false)
    setIntro(false)
  }

  const showResult = (next: Analysis) =>
    withTransition(() => {
      if (!analysis) homeScroll.current = window.scrollY
      startFresh(next)
      setCropping(null)
      window.scrollTo({ top: 0, behavior: 'instant' })
    })

  const goHome = () => {
    withTransition(() => {
      flushSync(() => startFresh(null))
      window.scrollTo({ top: homeScroll.current, behavior: 'instant' })
    })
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

  const analyzeFile = async (file: File, original: File) => {
    const url = URL.createObjectURL(file)
    let aspect: number
    try {
      aspect = await imageAspect(url)
    } catch (e) {
      URL.revokeObjectURL(url)
      setCropping(null)
      alert((e as Error).message)
      return
    }
    setLastDemo(null)
    // Detection starts after the new screen is in place, so starting fresh cannot cancel it.
    withTransition(() => {
      if (!analysis) homeScroll.current = window.scrollY
      startFresh({ source: { kind: 'upload', name: original.name, url }, file, original, aspect, status: 'detecting', result: null, error: null })
      setCropping(null)
      window.scrollTo({ top: 0, behavior: 'instant' })
      void runDetection(file)
    })
  }

  /** New uploads go through the crop step first. */
  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) return alert('Please choose an image file.')
    setCropping(file)
  }, [])

  const handleDemo = (demo: DemoCoin) => {
    const { width, height } = demo.result.image
    // Name the clicked coin before the browser captures the old screen.
    flushSync(() => setLastDemo(demo.id))
    showResult({
      source: { kind: 'demo', name: `${RULERS[demo.id].name} · sample coin`, url: demo.url },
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

  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setSettled(true), 1500)
    return () => clearTimeout(timer)
  }, [result])

  const rows: Detection[][] = useMemo(
    () => readingRows((result?.predictions ?? []).map((p, i) => ({ ...p, id: p.detection_id ?? String(i) }))),
    [result],
  )
  const detections = useMemo(() => rows.flat(), [rows])

  const shown = useMemo(() => detections.filter((d) => d.confidence >= minConfidence), [detections, minConfidence])
  const isActive = useCallback((d: Detection) => d.confidence >= minConfidence && !disabled.has(d.id), [disabled, minConfidence])

  const { features, proba } = useMemo(() => {
    if (!result) return { features: null, proba: null }
    const active = detections.filter(isActive)
    if (active.length === 0) return { features: null, proba: null }
    const features = buildFeatureVector(active, result.image.width, result.image.height)
    return { features, proba: predictProba(features) }
  }, [detections, isActive, result])

  const hover = (id: string | null) => {
    setHoveredId(id)
    if (id) setLastId(id)
  }

  const toggle = (id: string) =>
    setDisabled((s) => {
      const next = new Set(s)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const setAll = (enabled: boolean) => setDisabled(enabled ? new Set() : new Set(shown.map((d) => d.id)))

  const resultMenu: MenuItem[] = [
    { label: 'New coin', icon: ArrowLeft, to: goHome },
    { label: 'Coin', icon: Coins, to: 'coin' },
    { label: 'Ruler', icon: Crown, to: 'ruler' },
    ...(result ? [{ label: 'Inscription', icon: Languages, to: 'letters' }] : []),
  ]

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-8 pb-20 short:pt-6 sm:px-6 sm:pt-16">
        {!analysis ? (
          <>
            <UploadHero demos={DEMO_COINS} intro={intro} lastDemo={lastDemo} onFile={handleFile} onDemo={handleDemo} />
            <HowItWorks intro={intro} />
            <About intro={intro} />
          </>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 land:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] land:items-start lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-start">
            <div id="coin" className="animate-fade-up min-w-0 scroll-mt-6 lg:sticky lg:top-6">
              <CoinViewer
                url={analysis.source.url}
                name={analysis.source.name}
                aspect={analysis.aspect}
                space={result?.image ?? null}
                detections={shown}
                isActive={isActive}
                hoveredId={hoveredId}
                onHover={hover}
                onToggle={toggle}
                showBoxes={showBoxes}
                onShowBoxesChange={setShowBoxes}
                detecting={analysis.status === 'detecting'}
                onReset={goHome}
                stagger={!settled}
                onCrop={analysis.original ? () => setCropping(analysis.original!) : undefined}
              />
            </div>

            <div className="flex min-w-0 flex-col gap-5">
              <div id="ruler" className="scroll-mt-6">
                <ResultCard
                  proba={proba}
                  detecting={analysis.status === 'detecting'}
                  error={analysis.error}
                  onRetry={analysis.file && analysis.error !== NOT_CONFIGURED ? () => void runDetection(analysis.file!) : undefined}
                />
              </div>
              {result && (
                <>
                  <LettersPanel
                    rows={rows}
                    detail={detections.find((d) => d.id === (hoveredId ?? lastId)) ?? null}
                    stagger={!settled}
                    isActive={isActive}
                    disabled={disabled}
                    minConfidence={minConfidence}
                    onMinConfidenceChange={setMinConfidence}
                    hoveredId={hoveredId}
                    onHover={hover}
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

      <FloatingMenu key={analysis ? 'result' : 'home'} items={analysis ? resultMenu : HOME_MENU} />

      {cropping && (
        <CropDialog
          key={`${cropping.name}-${cropping.lastModified}-${cropping.size}`}
          file={cropping}
          onCancel={() => setCropping(null)}
          onDone={(file) => void analyzeFile(file, cropping)}
        />
      )}

      <footer className="border-t border-white/[0.05] px-20 py-8 pb-[max(2rem,env(safe-area-inset-bottom))] text-center text-xs text-stone-600">
        Predictions are estimates from machine-learning models and may be wrong.
      </footer>
    </div>
  )
}
