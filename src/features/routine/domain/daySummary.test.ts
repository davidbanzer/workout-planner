import { describe, expect, it } from 'vitest'
import type { Exercise } from '@/features/exercises/domain/types'
import { nextPending, summarizeDay } from './daySummary'

const ex = (
  id: string,
  primaryMuscles: Exercise['primaryMuscles'],
  secondaryMuscles: Exercise['secondaryMuscles'],
): Exercise => ({
  id,
  name: id,
  pattern: 'horizontal_push',
  primaryMuscles,
  secondaryMuscles,
  equipment: 'machine',
  minLevel: 'beginner',
  cues: ['a', 'b', 'c'],
})
const db = new Map([
  ['press', ex('press', ['chest'], ['triceps', 'front_delts'])],
  ['fondos', ex('fondos', ['triceps'], ['chest'])],
])

describe('summarizeDay', () => {
  const day = {
    title: 'Empuje',
    items: [
      { exerciseId: 'press', sets: 4, reps: '8–12', restSec: 90 },
      { exerciseId: 'fondos', sets: 3, reps: '8–12', restSec: 60 },
      { exerciseId: 'ya-no-existe', sets: 3, reps: '10', restSec: 60 },
    ],
  }

  it('ignora ejercicios que ya no están en el catálogo', () => {
    expect(summarizeDay(day, (id) => db.get(id)).exercises.map((e) => e.id)).toEqual([
      'press',
      'fondos',
    ])
  })

  it('un músculo principal en algún ejercicio no figura como secundario', () => {
    const s = summarizeDay(day, (id) => db.get(id))
    expect(s.primary).toEqual(['chest', 'triceps'])
    expect(s.secondary).toEqual(['front_delts'])
  })

  it('estima minutos con series, descansos y cardio, redondeado a 5', () => {
    // 4×(40+90) + 3×(40+60) + 3×(40+60) = 1120 s ≈ 18,7 min → 20; + 15 de cardio → 35
    expect(summarizeDay(day, (id) => db.get(id)).minutes).toBe(20)
    expect(
      summarizeDay({ ...day, cardio: { minutes: 15, note: '' } }, (id) => db.get(id)).minutes,
    ).toBe(35)
  })
})

describe('nextPending', () => {
  it('saltea los que ya están hechos y da la vuelta', () => {
    expect(nextPending([3, 3, 3], [3, 0, 0], 0)).toBe(1)
    expect(nextPending([3, 3, 3], [3, 3, 0], 0)).toBe(2)
    expect(nextPending([3, 3, 3], [1, 3, 3], 2)).toBe(0)
  })

  it('-1 si no queda otro pendiente', () => {
    expect(nextPending([3, 3], [0, 3], 0)).toBe(-1)
    expect(nextPending([3], [0], 0)).toBe(-1)
  })
})
