import { catalog } from './data/catalog'

export { catalog }
export * from './domain/types'
export { filterExercises } from './domain/filterExercises'
export { findAlternatives, type Alternative } from './domain/findAlternatives'
export * from './labels'
export { MuscleMap } from './components/MuscleMap'
export { ExerciseAnimation } from './components/ExerciseAnimation'
export { LevelMeter } from './components/LevelMeter'
export { dominantView } from './domain/muscleView'
export { ExerciseList } from './components/ExerciseList'
export { ExerciseDetail } from './components/ExerciseDetail'

const byId = new Map(catalog.map((e) => [e.id, e]))
export const getExercise = (id: string) => byId.get(id)
