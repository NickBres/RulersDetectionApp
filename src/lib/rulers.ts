import type { RulerId } from './classifier'

export interface Ruler {
  id: RulerId
  name: string
  hebrewName: string
  reign: string
  inscription: string
}

export const RULERS: Record<RulerId, Ruler> = {
  john_hyrcanus: {
    id: 'john_hyrcanus',
    name: 'John Hyrcanus I',
    hebrewName: 'יהוחנן',
    reign: '134–104 BCE',
    inscription: 'Yehoḥanan the High Priest and the Council of the Jews',
  },
  yehuda_aristobulus: {
    id: 'yehuda_aristobulus',
    name: 'Judah Aristobulus I',
    hebrewName: 'יהודה',
    reign: '104–103 BCE',
    inscription: 'Yehudah the High Priest and the Council of the Jews',
  },
  alexander_jannaeus: {
    id: 'alexander_jannaeus',
    name: 'Alexander Jannaeus',
    hebrewName: 'יהונתן',
    reign: '103–76 BCE',
    inscription: 'Yehonatan the High Priest and the Council of the Jews',
  },
}
