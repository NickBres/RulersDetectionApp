import model from '../data/ruler-model.json'

/**
 * Pure-TypeScript evaluator for the exported XGBoost `multi:softprob` model.
 * Each tree is stored as parallel arrays; leaves have left child -1 and keep
 * their value in `c`. Comparisons use float32, as XGBoost does.
 */
interface Tree {
  l: number[]
  r: number[]
  f: number[]
  c: number[]
  d: number[]
}

const trees = model.trees as Tree[]
const treeClass = model.treeClass as number[]
const f32 = Math.fround

export const RULER_IDS = ['alexander_jannaeus', 'john_hyrcanus', 'yehuda_aristobulus'] as const
export type RulerId = (typeof RULER_IDS)[number]

export function predictProba(features: number[]): Record<RulerId, number> {
  const x = features.map(f32)
  const margin = new Array<number>(model.numClass).fill(model.baseMargin)

  for (let t = 0; t < trees.length; t++) {
    const tree = trees[t]
    let n = 0
    while (tree.l[n] !== -1) {
      const v = x[tree.f[n]]
      if (Number.isNaN(v)) n = tree.d[n] ? tree.l[n] : tree.r[n]
      else n = v < f32(tree.c[n]) ? tree.l[n] : tree.r[n]
    }
    margin[treeClass[t]] += tree.c[n]
  }

  const max = Math.max(...margin)
  const exps = margin.map((m) => Math.exp(m - max))
  const sum = exps.reduce((a, b) => a + b, 0)
  return Object.fromEntries(RULER_IDS.map((id, i) => [id, exps[i] / sum])) as Record<RulerId, number>
}
