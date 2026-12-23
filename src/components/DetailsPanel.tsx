import { Check, ChevronDown, Copy } from 'lucide-react'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { FEATURE_KINDS } from '../lib/features'
import { ALL_LETTERS, letterInfo } from '../lib/letters'
import type { DetectionResult } from '../lib/types'

interface Props {
  features: number[] | null
  raw: DetectionResult | null
}

export function DetailsPanel({ features, raw }: Props) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(JSON.stringify(raw, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="card divide-y divide-white/[0.06]">
      {features && (
        <Disclosure title="Feature vector" hint="84 normalized values sent to the classifier">
          <div className="-mx-1 overflow-x-auto">
            <table className="w-full min-w-[480px] text-right text-xs tabular-nums">
              <thead className="text-stone-500">
                <tr>
                  <th className="px-2 py-2 text-left font-medium">Letter</th>
                  {FEATURE_KINDS.map((k) => (
                    <th key={k} className="px-2 py-2 font-medium">
                      {k}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ALL_LETTERS.map((letter, li) => {
                  const row = features.slice(li * 6, li * 6 + 6)
                  const empty = row.every((v) => v === 0)
                  return (
                    <tr key={letter} className={`border-t border-white/[0.04] ${empty ? 'text-stone-600' : 'text-stone-300'}`}>
                      <td className="px-2 py-1.5 text-left">
                        <span
                          className={`font-hebrew ${empty ? '' : 'text-letter'}`}
                          style={{ '--letter': letterInfo(letter).color } as CSSProperties}
                        >
                          {letterInfo(letter).glyph}
                        </span>{' '}
                        {letterInfo(letter).name}
                      </td>
                      {row.map((v, i) => (
                        <td key={i} className="px-2 py-1.5">
                          {v === 0 ? '—' : v.toFixed(3)}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Disclosure>
      )}
      {raw && (
        <Disclosure title="Raw detector output" hint={`${raw.predictions.length} detections · JSON`}>
          <div className="relative">
            <button
              onClick={copy}
              className="absolute top-2 right-2 inline-flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-stone-300 hover:bg-white/10"
            >
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <pre className="max-h-80 overflow-auto rounded-xl bg-ink-950/70 p-4 text-xs leading-relaxed text-stone-400">
              {JSON.stringify(raw, null, 2)}
            </pre>
          </div>
        </Disclosure>
      )}
    </div>
  )
}

function Disclosure({ title, hint, children }: { title: string; hint: string; children: ReactNode }) {
  return (
    <details className="group px-6 sm:px-7">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-sm font-medium text-stone-200">{title}</span>
          <span className="block text-xs text-stone-500">{hint}</span>
        </span>
        <ChevronDown className="size-4 text-stone-500 transition duration-300 group-open:rotate-180" />
      </summary>
      <div className="pb-5">{children}</div>
    </details>
  )
}
