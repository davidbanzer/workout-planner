import type { Equipment, Level, Muscle, Pattern } from './domain/types'

export const muscleLabel: Record<Muscle, string> = {
  chest: 'Pecho',
  front_delts: 'Deltoides frontal',
  side_delts: 'Deltoides lateral',
  rear_delts: 'Deltoides posterior',
  traps: 'Trapecio',
  upper_back: 'Espalda alta',
  lats: 'Dorsales',
  lower_back: 'Lumbares',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  forearms: 'Antebrazos',
  abs: 'Abdominales',
  obliques: 'Oblicuos',
  glutes: 'Glúteos',
  abductors: 'Glúteo medio',
  adductors: 'Aductores',
  quads: 'Cuádriceps',
  hamstrings: 'Isquiotibiales',
  calves: 'Gemelos',
}

export const patternLabel: Record<Pattern, string> = {
  squat: 'Sentadilla',
  hinge: 'Bisagra de cadera',
  lunge: 'Zancada',
  hip_extension: 'Extensión de cadera',
  knee_extension: 'Extensión de rodilla',
  knee_flexion: 'Flexión de rodilla',
  hip_abduction: 'Abducción de cadera',
  calf: 'Pantorrilla',
  horizontal_push: 'Empuje horizontal',
  vertical_push: 'Empuje vertical',
  chest_fly: 'Aperturas',
  horizontal_pull: 'Remo',
  vertical_pull: 'Tirón vertical',
  shoulder_abduction: 'Elevación lateral',
  elbow_flexion: 'Curl',
  elbow_extension: 'Extensión de tríceps',
  core: 'Core',
}

export const equipmentLabel: Record<Equipment, string> = {
  machine: 'Máquina',
  cable: 'Polea',
  dumbbell: 'Mancuernas',
  barbell: 'Barra',
  kettlebell: 'Pesa rusa',
  bodyweight: 'Peso corporal',
  band: 'Banda elástica',
}

export const levelLabel: Record<Level, string> = {
  beginner: 'Principiante',
  intermediate: 'Intermedio',
  advanced: 'Avanzado',
}

/** Agrupación que entiende cualquiera, para filtrar el catálogo */
export const MUSCLE_GROUPS = [
  { id: 'chest', label: 'Pecho', muscles: ['chest'] },
  { id: 'back', label: 'Espalda', muscles: ['lats', 'upper_back', 'traps', 'lower_back'] },
  { id: 'shoulders', label: 'Hombros', muscles: ['front_delts', 'side_delts', 'rear_delts'] },
  { id: 'arms', label: 'Brazos', muscles: ['biceps', 'triceps', 'forearms'] },
  { id: 'legs', label: 'Piernas', muscles: ['quads', 'hamstrings', 'adductors', 'calves'] },
  { id: 'glutes', label: 'Glúteos', muscles: ['glutes', 'abductors'] },
  { id: 'core', label: 'Core', muscles: ['abs', 'obliques'] },
] as const satisfies readonly { id: string; label: string; muscles: readonly Muscle[] }[]

export type MuscleGroupId = (typeof MUSCLE_GROUPS)[number]['id']
