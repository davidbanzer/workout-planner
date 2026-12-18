import type { Profile } from '@/features/profile/profile.schema'

export interface PlannedExercise {
  exerciseId: string
  sets: number
  /** Rango legible: "8–12", "30 s" */
  reps: string
  restSec: number
}

export interface DayPlan {
  /** Nombre del día: "Torso", "Pierna", "Full body A" */
  title: string
  items: PlannedExercise[]
  /** Cardio de baja intensidad al final, cuando el objetivo lo pide */
  cardio?: { minutes: number; note: string }
}

/** Resultado puro del generador */
export interface GeneratedWeek {
  seed: number
  profile: Profile
  days: DayPlan[]
}

/** Lo que se guarda: el generado más identidad */
export interface WeekPlan extends GeneratedWeek {
  id: string
  createdAt: string
}
