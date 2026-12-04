import { describe, expect, it } from 'vitest'
import { predictProba, RULER_IDS } from '../classifier'
import { buildFeatureVector } from '../features'
import { DEMO_COINS } from '../demos'
import reference from './reference.json'

// reference.json holds features + predict_proba from the original Python XGBoost pickle.
const ref = reference as Record<string, { features: number[]; proba: number[] }>

describe('ruler classifier (parity with Python XGBoost)', () => {
  for (const coin of DEMO_COINS) {
    it(coin.id, () => {
      const { image, predictions } = coin.result
      const features = buildFeatureVector(predictions, image.width, image.height)
      features.forEach((v, i) => expect(v).toBeCloseTo(ref[coin.id].features[i], 9))

      const proba = predictProba(features)
      RULER_IDS.forEach((id, i) => expect(proba[id]).toBeCloseTo(ref[coin.id].proba[i], 5))
      const top = RULER_IDS.reduce((a, b) => (proba[a] > proba[b] ? a : b))
      expect(top).toBe(coin.id)
    })
  }
})
