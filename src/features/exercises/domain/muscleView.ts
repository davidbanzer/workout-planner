import type { Muscle } from './types'

export type View = 'front' | 'back'

const BACK_ONLY = new Set<Muscle>([
  'rear_delts',
  'upper_back',
  'lats',
  'lower_back',
  'triceps',
  'glutes',
  'abductors',
  'hamstrings',
])
const FRONT_ONLY = new Set<Muscle>([
  'chest',
  'front_delts',
  'biceps',
  'abs',
  'obliques',
  'quads',
  'adductors',
])

const side = (m: Muscle) => (BACK_ONLY.has(m) ? 1 : FRONT_ONLY.has(m) ? -1 : 0)
const score = (ms: readonly Muscle[]) => ms.reduce((n, m) => n + side(m), 0)

/** Vista donde se ven más músculos principales; si empatan, manda el primero (el más importante) */
export function dominantView(primary: readonly Muscle[], secondary: readonly Muscle[] = []): View {
  const s =
    score(primary) || side(primary.find((m) => side(m) !== 0) ?? 'traps') || score(secondary)
  return s > 0 ? 'back' : 'front'
}
