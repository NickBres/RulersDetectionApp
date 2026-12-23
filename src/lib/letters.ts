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
}

const INFO: Record<LetterClass, LetterInfo> = {
  A: { name: 'Alpha', glyph: 'α' }, // Greek alpha monogram, not Hebrew aleph. Lowercase, as the capital looks like a Latin A.
  Bet: { name: 'Bet', glyph: 'ב' },
  Gimel: { name: 'Gimel', glyph: 'ג' },
  Dalet: { name: 'Dalet', glyph: 'ד' },
  Hei: { name: 'Hei', glyph: 'ה' },
  Vav: { name: 'Vav', glyph: 'ו' },
  Het: { name: 'Het', glyph: 'ח' },
  Yod: { name: 'Yod', glyph: 'י' },
  Kaf: { name: 'Kaf', glyph: 'כ' },
  Lamed: { name: 'Lamed', glyph: 'ל' },
  Mem: { name: 'Mem', glyph: 'מ' },
  Nun: { name: 'Nun', glyph: 'נ' },
  Resh: { name: 'Resh', glyph: 'ר' },
  Taf: { name: 'Taf', glyph: 'ת' },
}

export function letterInfo(cls: string): LetterInfo {
  return INFO[cls as LetterClass] ?? { name: cls, glyph: '?' }
}
