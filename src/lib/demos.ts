import alexander from '../data/demo/alexander_jannaeus.json'
import john from '../data/demo/john_hyrcanus.json'
import yehuda from '../data/demo/yehuda_aristobulus.json'
import type { DetectionResult } from './types'

export interface DemoCoin {
  id: string
  label: string
  url: string
  result: DetectionResult
}

/** Sample coins with cached detector output, so the app works without an API key. */
export const DEMO_COINS: DemoCoin[] = [
  { id: 'john_hyrcanus', label: 'Sample A', url: '/demo/john_hyrcanus.png', result: john },
  { id: 'yehuda_aristobulus', label: 'Sample B', url: '/demo/yehuda_aristobulus.png', result: yehuda },
  { id: 'alexander_jannaeus', label: 'Sample C', url: '/demo/alexander_jannaeus.png', result: alexander },
]
