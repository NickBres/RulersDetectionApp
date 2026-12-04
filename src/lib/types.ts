/** A single letter detection as returned by the Roboflow object-detection API. */
export interface Prediction {
  x: number
  y: number
  width: number
  height: number
  confidence: number
  class: string
  class_id?: number
  detection_id?: string
}

export interface DetectionResult {
  image: { width: number; height: number }
  predictions: Prediction[]
}

/** A prediction with a stable id, used by the UI for selection state. */
export interface Detection extends Prediction {
  id: string
}

export interface CoinSource {
  kind: 'demo' | 'upload'
  name: string
  /** Displayable URL (object URL or public path). */
  url: string
}
