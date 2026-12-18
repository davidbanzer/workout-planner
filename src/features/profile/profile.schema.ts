import { z } from 'zod'
import { LEVELS } from '@/features/exercises/domain/types'

export const SEXES = ['male', 'female'] as const
export const GOALS = ['hypertrophy', 'strength', 'fat_loss', 'endurance'] as const
export const EMPHASES = ['balanced', 'upper', 'lower'] as const
export const DAYS = [2, 3, 4, 5, 6] as const

export const profileSchema = z.object({
  sex: z.enum(SEXES),
  heightCm: z.number().int().min(120).max(230),
  weightKg: z.number().min(30).max(250),
  level: z.enum(LEVELS),
  goal: z.enum(GOALS),
  daysPerWeek: z.union(DAYS.map((d) => z.literal(d))),
  /** Zona a priorizar: suma ejercicios de esa zona sin dejar de entrenar el resto */
  emphasis: z.enum(EMPHASES),
})

export type Profile = z.infer<typeof profileSchema>
export type Sex = Profile['sex']
export type Goal = Profile['goal']
export type Emphasis = Profile['emphasis']
export type DaysPerWeek = Profile['daysPerWeek']

export const bmi = ({ heightCm, weightKg }: Pick<Profile, 'heightCm' | 'weightKg'>) =>
  weightKg / (heightCm / 100) ** 2
