export const MUSCLES = [
  'chest',
  'front_delts',
  'side_delts',
  'rear_delts',
  'traps',
  'upper_back',
  'lats',
  'lower_back',
  'biceps',
  'triceps',
  'forearms',
  'abs',
  'obliques',
  'glutes',
  'abductors',
  'adductors',
  'quads',
  'hamstrings',
  'calves',
] as const
export type Muscle = (typeof MUSCLES)[number]

export const PATTERNS = [
  'squat',
  'hinge',
  'lunge',
  'hip_extension',
  'knee_extension',
  'knee_flexion',
  'hip_abduction',
  'calf',
  'horizontal_push',
  'vertical_push',
  'chest_fly',
  'horizontal_pull',
  'vertical_pull',
  'shoulder_abduction',
  'elbow_flexion',
  'elbow_extension',
  'core',
] as const
export type Pattern = (typeof PATTERNS)[number]

export const EQUIPMENT = [
  'machine',
  'cable',
  'dumbbell',
  'barbell',
  'kettlebell',
  'bodyweight',
  'band',
] as const
export type Equipment = (typeof EQUIPMENT)[number]

export const LEVELS = ['beginner', 'intermediate', 'advanced'] as const
export type Level = (typeof LEVELS)[number]

export interface Exercise {
  /** kebab-case, estable: se guarda en los planes del usuario */
  id: string
  name: string
  pattern: Pattern
  primaryMuscles: Muscle[]
  secondaryMuscles: Muscle[]
  equipment: Equipment
  minLevel: Level
  /** Pasos de ejecución, en orden */
  cues: string[]
  /** Cómo preparar la máquina o la polea antes de empezar; solo para esos equipos */
  setup?: string[]
}
