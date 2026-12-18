import { describe, expect, it } from 'vitest'
import { filterExercises } from './filterExercises'
import type { Exercise } from './types'

const ex = (id: string, name: string, extra: Partial<Exercise> = {}): Exercise => ({
  id,
  name,
  pattern: 'elbow_flexion',
  primaryMuscles: ['biceps'],
  secondaryMuscles: [],
  equipment: 'dumbbell',
  minLevel: 'beginner',
  cues: ['a', 'b', 'c'],
  ...extra,
})

const list = [
  ex('curl', 'Curl de bíceps con mancuernas'),
  ex('press', 'Press de banca con barra', {
    primaryMuscles: ['chest'],
    secondaryMuscles: ['triceps'],
    equipment: 'barbell',
  }),
  ex('fondos', 'Fondos en paralelas', {
    primaryMuscles: ['triceps'],
    equipment: 'bodyweight',
  }),
]

describe('filterExercises', () => {
  it('sin filtros devuelve todo', () => {
    expect(filterExercises(list, {})).toHaveLength(3)
  })

  it('busca sin importar tildes, mayúsculas ni orden de palabras', () => {
    expect(filterExercises(list, { q: 'BICEPS curl' }).map((e) => e.id)).toEqual(['curl'])
  })

  it('filtra por músculo principal, no secundario', () => {
    expect(filterExercises(list, { muscles: ['triceps'] }).map((e) => e.id)).toEqual(['fondos'])
  })

  it('combina equipo y búsqueda', () => {
    expect(filterExercises(list, { equipment: 'barbell', q: 'press' }).map((e) => e.id)).toEqual([
      'press',
    ])
    expect(filterExercises(list, { equipment: 'barbell', q: 'curl' })).toEqual([])
  })
})
