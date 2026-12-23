import type { Pattern } from '@/features/exercises/domain/types'
import type { DaysPerWeek, Emphasis } from '@/features/profile/domain/profile.schema'

export interface DayTemplate {
  title: string
  /** Orden: compuestos grandes, aislados, core al final. Diseñado para nivel intermedio. */
  slots: Pattern[]
}

const day = (title: string, ...slots: Pattern[]): DayTemplate => ({ title, slots })

const FULL_A = day(
  'Full body A',
  'squat',
  'horizontal_push',
  'vertical_pull',
  'hip_extension',
  'core',
)
const FULL_B = day(
  'Full body B',
  'hinge',
  'vertical_push',
  'horizontal_pull',
  'knee_extension',
  'core',
)
const FULL_C = day(
  'Full body C',
  'lunge',
  'horizontal_push',
  'vertical_pull',
  'elbow_flexion',
  'core',
)

const TORSO_A = day(
  'Torso A',
  'horizontal_push',
  'horizontal_pull',
  'vertical_push',
  'vertical_pull',
  'elbow_flexion',
  'elbow_extension',
)
const TORSO_B = day(
  'Torso B',
  'vertical_pull',
  'horizontal_push',
  'vertical_push',
  'horizontal_pull',
  'shoulder_abduction',
  'elbow_extension',
)
const LEGS_A = day('Pierna A', 'squat', 'hinge', 'lunge', 'knee_flexion', 'calf', 'core')
const LEGS_B = day('Pierna B', 'hinge', 'squat', 'hip_extension', 'knee_extension', 'calf', 'core')

const PUSH = day(
  'Empuje',
  'horizontal_push',
  'horizontal_push',
  'vertical_push',
  'chest_fly',
  'shoulder_abduction',
  'elbow_extension',
)
const PULL = day(
  'Tirón',
  'vertical_pull',
  'horizontal_pull',
  'horizontal_pull',
  'elbow_flexion',
  'elbow_flexion',
  'core',
)
const LEGS = day('Pierna', 'squat', 'hinge', 'lunge', 'knee_extension', 'calf', 'core')
const UPPER = day(
  'Torso',
  'horizontal_push',
  'horizontal_pull',
  'vertical_push',
  'vertical_pull',
  'shoulder_abduction',
  'elbow_flexion',
)
const LEGS_GLUTES = day(
  'Pierna y glúteos',
  'hinge',
  'squat',
  'hip_extension',
  'hip_abduction',
  'knee_flexion',
  'core',
)

const SPLITS: Record<DaysPerWeek, DayTemplate[]> = {
  2: [FULL_A, FULL_B],
  3: [FULL_A, FULL_B, FULL_C],
  4: [TORSO_A, LEGS_A, TORSO_B, LEGS_B],
  5: [PUSH, PULL, LEGS, UPPER, LEGS_GLUTES],
  6: [
    { ...PUSH, title: 'Empuje A' },
    { ...PULL, title: 'Tirón A' },
    { ...LEGS_A, title: 'Pierna A' },
    {
      ...PUSH,
      title: 'Empuje B',
      slots: [
        'vertical_push',
        'horizontal_push',
        'horizontal_push',
        'chest_fly',
        'shoulder_abduction',
        'elbow_extension',
      ],
    },
    {
      ...PULL,
      title: 'Tirón B',
      slots: [
        'horizontal_pull',
        'vertical_pull',
        'horizontal_pull',
        'elbow_flexion',
        'elbow_flexion',
        'core',
      ],
    },
    { ...LEGS_B, title: 'Pierna B' },
  ],
}

/** Con 5 y 6 días el reparto normal carga más el torso: si se prioriza pierna, se da vuelta */
const LOWER_SPLITS: Partial<Record<DaysPerWeek, DayTemplate[]>> = {
  5: [LEGS_A, TORSO_A, LEGS_GLUTES, TORSO_B, LEGS_B],
  6: [LEGS_A, PUSH, LEGS_GLUTES, PULL, LEGS_B, UPPER],
}

export const splitFor = (days: DaysPerWeek, emphasis: Emphasis): DayTemplate[] =>
  (emphasis === 'lower' && LOWER_SPLITS[days]) || SPLITS[days]

/** Nombres de los días de la semana para N días de entrenamiento */
export const describeDays = (days: DaysPerWeek, emphasis: Emphasis) =>
  splitFor(days, emphasis).map((d) => d.title)

const LOWER: readonly Pattern[] = [
  'squat',
  'hinge',
  'lunge',
  'hip_extension',
  'knee_extension',
  'knee_flexion',
  'hip_abduction',
  'calf',
]
const UPPER_SLOTS: readonly Pattern[] = [
  'horizontal_push',
  'vertical_push',
  'horizontal_pull',
  'vertical_pull',
  'chest_fly',
  'shoulder_abduction',
  'elbow_flexion',
  'elbow_extension',
]
export const COMPOUND: readonly Pattern[] = [
  'squat',
  'hinge',
  'lunge',
  'horizontal_push',
  'vertical_push',
  'horizontal_pull',
  'vertical_pull',
]

export const hasLower = (slots: readonly Pattern[]) => slots.some((s) => LOWER.includes(s))
export const hasUpper = (slots: readonly Pattern[]) => slots.some((s) => UPPER_SLOTS.includes(s))
