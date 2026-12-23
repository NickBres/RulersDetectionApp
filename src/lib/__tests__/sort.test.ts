import { describe, expect, it } from 'vitest'
import { DEMO_COINS } from '../demos'
import { letterInfo } from '../letters'
import { readingRows } from '../sort'

const EXPECTED = {
  john_hyrcanus: ['יהוח', 'נהכהנ', 'הגדלוח', 'ברהיה', 'דימ'],
  yehuda_aristobulus: ['יהוד', 'הכהנגד', 'ולוחבר', 'היהו', 'מ'],
  alexander_jannaeus: ['יהו', 'נתנהכ', 'הנהגדלו', 'חברהי', 'דימ'],
}

describe('readingRows', () => {
  for (const coin of DEMO_COINS) {
    it(`reads the rows of ${coin.id}`, () => {
      const rows = readingRows(coin.result.predictions)
      expect(rows.map((row) => row.map((p) => letterInfo(p.class).glyph).join(''))).toEqual(EXPECTED[coin.id])
    })
  }

  it('handles no letters and one letter', () => {
    expect(readingRows([])).toEqual([])
    const one = DEMO_COINS[0].result.predictions[0]
    expect(readingRows([one])).toEqual([[one]])
  })
})
