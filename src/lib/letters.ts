/** Letter classes the detector knows, in the order the classifier's feature vector expects. */
export const ALL_LETTERS = [
  'A',
  'Bet',
  'Gimel',
  'Dalet',
  'Hei',
  'Vav',
  'Het',
  'Yod',
  'Kaf',
  'Lamed',
  'Mem',
  'Nun',
  'Resh',
  'Taf',
] as const

export type LetterClass = (typeof ALL_LETTERS)[number]

interface LetterInfo {
  name: string
  glyph: string
  color: string
}

const INFO: Record<LetterClass, LetterInfo> = {
  A: { name: 'Alpha', glyph: 'Α', color: '#ff7a59' }, // Greek alpha monogram, not Hebrew aleph
  Bet: { name: 'Bet', glyph: 'ב', color: '#4ade80' },
  Gimel: { name: 'Gimel', glyph: 'ג', color: '#60a5fa' },
  Dalet: { name: 'Dalet', glyph: 'ד', color: '#facc15' },
  Hei: { name: 'Hei', glyph: 'ה', color: '#c084fc' },
  Vav: { name: 'Vav', glyph: 'ו', color: '#f87171' },
  Het: { name: 'Het', glyph: 'ח', color: '#2dd4bf' },
  Yod: { name: 'Yod', glyph: 'י', color: '#38bdf8' },
  Kaf: { name: 'Kaf', glyph: 'כ', color: '#e879f9' },
  Lamed: { name: 'Lamed', glyph: 'ל', color: '#fb923c' },
  Mem: { name: 'Mem', glyph: 'מ', color: '#a3e635' },
  Nun: { name: 'Nun', glyph: 'נ', color: '#94a3b8' },
  Resh: { name: 'Resh', glyph: 'ר', color: '#f472b6' },
  Taf: { name: 'Taf', glyph: 'ת', color: '#fde68a' },
}

export function letterInfo(cls: string): LetterInfo {
  return INFO[cls as LetterClass] ?? { name: cls, glyph: '?', color: '#a8a29e' }
}
