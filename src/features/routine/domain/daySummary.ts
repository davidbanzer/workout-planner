import type { Exercise, Muscle } from '@/features/exercises/domain/types'
import type { DayPlan } from './types'

/** Segundos de trabajo estimados por serie */
const SET_SECONDS = 40

export interface DaySummary {
  exercises: Exercise[]
  primary: Muscle[]
  /** Músculos que trabajan como secundarios y nunca como principales ese día */
  secondary: Muscle[]
  minutes: number
}

export function summarizeDay(day: DayPlan, getExercise: (id: string) => Exercise | undefined) {
  const exercises = day.items.flatMap((i) => getExercise(i.exerciseId) ?? [])
  const primary = [...new Set(exercises.flatMap((e) => e.primaryMuscles))]
  const secondary = [...new Set(exercises.flatMap((e) => e.secondaryMuscles))].filter(
    (m) => !primary.includes(m),
  )
  const seconds = day.items.reduce((t, i) => t + i.sets * (SET_SECONDS + i.restSec), 0)
  // Redondeo a 5 minutos: es una estimación, no un cronómetro
  const minutes = Math.max(5, Math.round((seconds / 60 + (day.cardio?.minutes ?? 0)) / 5) * 5)
  return { exercises, primary, secondary, minutes } satisfies DaySummary
}

/** Próximo ejercicio con series pendientes después de `after` (da la vuelta), o -1 si no queda otro */
export function nextPending(sets: number[], done: number[], after: number): number {
  for (let k = 1; k < sets.length; k++) {
    const i = (after + k) % sets.length
    if (done[i]! < sets[i]!) return i
  }
  return -1
}
