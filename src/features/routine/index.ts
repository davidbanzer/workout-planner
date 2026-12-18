import type { DaysPerWeek } from '@/features/profile'
import { SPLITS } from './domain/splits'

export type { WeekPlan, DayPlan, PlannedExercise } from './domain/types'
export { usePlanStore } from './usePlanStore'
export { WeekView } from './components/WeekView'
export { DayView } from './components/DayView'
export { Home } from './components/Home'
export { NoPlan } from './components/NoPlan'

/** Nombres de los días de la semana para N días de entrenamiento */
export const describeDays = (days: DaysPerWeek) => SPLITS[days].map((d) => d.title)
