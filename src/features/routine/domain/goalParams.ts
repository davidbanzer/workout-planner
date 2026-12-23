import type { Level } from '@/features/exercises/domain/types'
import type { Goal, Sex } from '@/features/profile/domain/profile.schema'

export interface SetScheme {
  sets: number
  reps: string
  restSec: number
}

const s = (sets: number, reps: string, restSec: number): SetScheme => ({ sets, reps, restSec })

/**
 * Series, repeticiones y descanso según objetivo y nivel: [compuestos, aislados].
 * Principiante: menos series y más repeticiones, para aprender la técnica con cargas moderadas.
 * Avanzado: más series y, en fuerza e hipertrofia, menos repeticiones con más peso.
 */
const SCHEMES: Record<Goal, Record<Level, [SetScheme, SetScheme]>> = {
  strength: {
    beginner: [s(3, '5–8', 120), s(2, '10–12', 60)],
    intermediate: [s(5, '3–5', 180), s(3, '8–10', 90)],
    advanced: [s(5, '2–4', 180), s(3, '6–8', 90)],
  },
  hypertrophy: {
    beginner: [s(3, '10–12', 75), s(2, '12–15', 60)],
    intermediate: [s(4, '8–12', 90), s(3, '10–15', 60)],
    advanced: [s(5, '6–10', 120), s(4, '10–12', 60)],
  },
  fat_loss: {
    beginner: [s(3, '12–15', 60), s(2, '12–15', 45)],
    intermediate: [s(3, '12–15', 45), s(3, '15–20', 30)],
    advanced: [s(4, '10–15', 45), s(4, '15–20', 30)],
  },
  endurance: {
    beginner: [s(2, '12–15', 45), s(2, '15–20', 45)],
    intermediate: [s(3, '15–20', 30), s(2, '20–25', 30)],
    advanced: [s(4, '15–20', 30), s(3, '20–25', 30)],
  },
}

/** Reps de core isométrico (planchas) */
const PLANK: Record<Goal, string> = {
  strength: '30 s',
  hypertrophy: '30 s',
  fat_loss: '40 s',
  endurance: '45 s',
}
const MAX_SETS: Record<Level, number> = { beginner: 3, intermediate: 5, advanced: 5 }

interface SchemeInput {
  goal: Goal
  level: Level
  sex: Sex
  isCompound: boolean
  isCore: boolean
  /** true si es de la zona elegida, false si es de la otra, undefined si no hay zona que priorizar */
  priority?: boolean
  exerciseName: string
}

export function schemeFor(i: SchemeInput): SetScheme {
  const scheme = { ...SCHEMES[i.goal][i.level][i.isCompound ? 0 : 1] }
  if (i.isCore) {
    scheme.reps = i.exerciseName.includes('Plancha') ? PLANK[i.goal] : '12–15'
    scheme.sets = Math.min(scheme.sets, 3)
  } else if (i.priority === true) {
    scheme.sets = Math.min(MAX_SETS[i.level], scheme.sets + 1)
  } else if (i.priority === false) {
    // La otra zona baja a mantenimiento: nunca menos de 3 series en compuestos ni 2 en aislados
    scheme.sets = Math.max(Math.min(scheme.sets, i.isCompound ? 3 : 2), scheme.sets - 1)
  }
  // En promedio las mujeres se recuperan antes entre series: ~20% menos de descanso, en pasos de 15 s
  if (i.sex === 'female')
    scheme.restSec = Math.max(30, Math.round((scheme.restSec * 0.8) / 15) * 15)
  return scheme
}

export const cardioFor = (
  goal: Goal,
  highBmi: boolean,
): { minutes: number; note: string } | undefined => {
  if (goal !== 'fat_loss' && goal !== 'endurance') return undefined
  const fat = goal === 'fat_loss'
  const minutes = (fat ? 15 : 20) + (highBmi ? 5 : 0)
  const note = highBmi
    ? 'Bici o elíptica, bajo impacto y a ritmo constante'
    : fat
      ? 'Bici o elíptica a ritmo que te deje hablar'
      : 'Cinta caminando en inclinación o bici'
  return { minutes, note }
}
