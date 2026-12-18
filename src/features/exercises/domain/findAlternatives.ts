import { LEVELS, type Exercise, type Level, type Muscle } from './types'

export interface Alternative {
  exercise: Exercise
  /** Músculos principales que comparte con el original */
  shared: Muscle[]
  /** false = otro movimiento que trabaja el mismo músculo; se ofrece solo si no hay del mismo */
  samePattern: boolean
}

interface Options {
  /** Nivel del usuario: no ofrece ejercicios más técnicos */
  level?: Level
  /** Ids a evitar (los que ya están en la sesión) */
  exclude?: readonly string[]
}

const rank = (l: Level) => LEVELS.indexOf(l)
/** Con menos opciones que esto del mismo movimiento, se suman otros movimientos */
const MIN_OPTIONS = 3

/**
 * Ejercicios que reemplazan a `target` cuando su máquina está ocupada: mismo patrón de
 * movimiento y al menos un músculo principal en común. Primero los que comparten más
 * músculos; a igualdad, los de otro equipo (si una máquina está ocupada, otra igual también puede estarlo).
 */
export function findAlternatives(
  target: Exercise,
  exercises: readonly Exercise[],
  { level = 'advanced', exclude = [] }: Options = {},
): Alternative[] {
  const pool = exercises.filter(
    (e) => e.id !== target.id && !exclude.includes(e.id) && rank(e.minLevel) <= rank(level),
  )
  const withShared = (e: Exercise): Alternative => ({
    exercise: e,
    shared: e.primaryMuscles.filter((m) => target.primaryMuscles.includes(m)),
    samePattern: e.pattern === target.pattern,
  })
  const byScore = (a: Alternative, b: Alternative) =>
    b.shared.length - a.shared.length ||
    Number(a.exercise.equipment === target.equipment) -
      Number(b.exercise.equipment === target.equipment)

  const same = pool
    .filter((e) => e.pattern === target.pattern)
    .map(withShared)
    .filter((a) => a.shared.length > 0)
    .sort(byScore)
  if (same.length >= MIN_OPTIONS) return same

  // Pocas opciones del mismo movimiento (y pueden estar ocupadas también): se completa con
  // otros movimientos que tengan como principal su músculo más importante
  const [main] = target.primaryMuscles
  const others = pool
    .filter((e) => e.pattern !== target.pattern && main && e.primaryMuscles.includes(main))
    .map(withShared)
    .sort(byScore)
  return [...same, ...others].slice(0, Math.max(same.length, MIN_OPTIONS))
}
