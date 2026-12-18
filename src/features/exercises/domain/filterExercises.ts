import type { Equipment, Exercise, Muscle } from './types'

export interface ExerciseFilters {
  q?: string
  /** Músculos del grupo elegido: alcanza con que uno sea principal */
  muscles?: readonly Muscle[]
  equipment?: Equipment
}

/** Minúsculas y sin tildes, para que "biceps" encuentre "Bíceps" */
export const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()

export function filterExercises(
  exercises: readonly Exercise[],
  { q, muscles, equipment }: ExerciseFilters,
): Exercise[] {
  const words = q ? normalize(q).split(/\s+/).filter(Boolean) : []
  return exercises.filter(
    (e) =>
      (!equipment || e.equipment === equipment) &&
      (!muscles?.length || e.primaryMuscles.some((m) => muscles.includes(m))) &&
      words.every((w) => normalize(e.name).includes(w)),
  )
}
