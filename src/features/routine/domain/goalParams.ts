import type { Level } from '@/features/exercises/domain/types'
import type { Goal } from '@/features/profile/profile.schema'

export interface SetScheme {
  sets: number
  reps: string
  restSec: number
}

interface GoalRow {
  compound: SetScheme
  isolation: SetScheme
  /** Reps de core isométrico (planchas) */
  plankReps: string
}

const GOAL_ROWS: Record<Goal, GoalRow> = {
  strength: {
    compound: { sets: 5, reps: '3–5', restSec: 180 },
    isolation: { sets: 3, reps: '8–10', restSec: 90 },
    plankReps: '30 s',
  },
  hypertrophy: {
    compound: { sets: 4, reps: '8–12', restSec: 90 },
    isolation: { sets: 3, reps: '10–15', restSec: 60 },
    plankReps: '30 s',
  },
  fat_loss: {
    compound: { sets: 3, reps: '12–15', restSec: 45 },
    isolation: { sets: 3, reps: '15–20', restSec: 30 },
    plankReps: '40 s',
  },
  endurance: {
    compound: { sets: 3, reps: '15–20', restSec: 30 },
    isolation: { sets: 2, reps: '20–25', restSec: 30 },
    plankReps: '45 s',
  },
}

interface SchemeInput {
  goal: Goal
  level: Level
  isCompound: boolean
  isCore: boolean
  exerciseName: string
}

export function schemeFor({
  goal,
  level,
  isCompound,
  isCore,
  exerciseName,
}: SchemeInput): SetScheme {
  const row = GOAL_ROWS[goal]
  const base = isCompound ? row.compound : row.isolation
  const scheme = { ...base }
  if (isCore) scheme.reps = exerciseName.includes('Plancha') ? row.plankReps : '12–15'
  if (level === 'beginner')
    scheme.sets = Math.min(scheme.sets, goal === 'strength' && isCompound ? 4 : 3)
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
