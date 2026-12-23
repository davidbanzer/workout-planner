import { beforeEach, describe, expect, it } from 'vitest'
import type { Profile } from '@/features/profile/domain/profile.schema'
import { usePlanStore } from './usePlanStore'

const profile: Profile = {
  sex: 'female',
  heightCm: 165,
  weightKg: 60,
  level: 'intermediate',
  goal: 'hypertrophy',
  daysPerWeek: 3,
  emphasis: 'lower',
}

describe('usePlanStore', () => {
  beforeEach(() => {
    localStorage.clear()
    usePlanStore.setState({ profile: undefined, plan: undefined, progress: undefined })
  })

  it('crea un plan con los días del perfil', () => {
    usePlanStore.getState().createPlan(profile)
    expect(usePlanStore.getState().plan?.days).toHaveLength(3)
  })

  it('marca y desmarca series en orden', () => {
    const s = usePlanStore.getState()
    s.createPlan(profile)
    const done = () => usePlanStore.getState().progress?.done[0]
    s.toggleSet(0, 0, 0)
    s.toggleSet(0, 0, 1)
    expect(done()).toBe(2)
    s.toggleSet(0, 0, 0) // tocar la primera desmarca todo desde ahí
    expect(done()).toBe(0)
    s.toggleSet(0, 0, 2) // saltar a la tercera marca las anteriores
    expect(done()).toBe(3)
  })

  it('cambiar de día o regenerar empieza de cero', () => {
    const s = usePlanStore.getState()
    s.createPlan(profile)
    s.toggleSet(0, 0, 1)
    s.toggleSet(1, 0, 0)
    expect(usePlanStore.getState().progress).toMatchObject({ day: 1, done: { 0: 1 } })
    s.regenerate()
    expect(usePlanStore.getState().progress).toBeUndefined()
  })

  it('descarta datos guardados que no validan', async () => {
    localStorage.setItem(
      'workout-planner',
      JSON.stringify({ state: { profile: { ...profile, daysPerWeek: 9 } }, version: 1 }),
    )
    await usePlanStore.persist.rehydrate()
    expect(usePlanStore.getState().profile).toBeUndefined()
  })
})

describe('swapExercise', () => {
  beforeEach(() => {
    localStorage.clear()
    usePlanStore.setState({ profile: undefined, plan: undefined, progress: undefined })
    usePlanStore.getState().createPlan(profile)
  })
  const original = () => usePlanStore.getState().plan!.days[0]!.items[1]!.exerciseId

  it('solo hoy: no toca la rutina guardada y conserva las series hechas', () => {
    const before = original()
    const s = usePlanStore.getState()
    s.toggleSet(0, 0, 0)
    s.swapExercise(0, 1, 'otro', false)
    const { progress } = usePlanStore.getState()
    expect(original()).toBe(before)
    expect(progress?.swaps).toEqual({ 1: 'otro' })
    expect(progress?.done[0]).toBe(1)
  })

  it('permanente: cambia la rutina y quita el cambio temporal de ese ejercicio', () => {
    const s = usePlanStore.getState()
    s.swapExercise(0, 1, 'temporal', false)
    s.swapExercise(0, 1, 'fijo', true)
    expect(original()).toBe('fijo')
    expect(usePlanStore.getState().progress?.swaps).toEqual({})
  })

  it('los cambios de hoy se descartan al pasar a otro día', () => {
    const s = usePlanStore.getState()
    s.swapExercise(0, 1, 'otro', false)
    s.toggleSet(1, 0, 0)
    expect(usePlanStore.getState().progress?.swaps).toBeUndefined()
  })
})

describe('historial', () => {
  beforeEach(() => {
    localStorage.clear()
    usePlanStore.setState({ profile: undefined, plan: undefined, progress: undefined, history: [] })
    usePlanStore.getState().createPlan(profile)
  })

  it('terminar registra la sesión con las series hechas y limpia el progreso', () => {
    const s = usePlanStore.getState()
    s.toggleSet(0, 0, 1)
    s.finishSession(0)
    const { history, progress, plan } = usePlanStore.getState()
    expect(progress).toBeUndefined()
    expect(history).toHaveLength(1)
    expect(history[0]).toMatchObject({ planId: plan!.id, day: 0, setsDone: 2 })
  })

  it('terminar dos veces el mismo día y fecha no duplica', () => {
    const s = usePlanStore.getState()
    s.finishSession(0)
    s.finishSession(0)
    expect(usePlanStore.getState().history).toHaveLength(1)
  })

  it('otra variante conserva el plan del mes', () => {
    const before = usePlanStore.getState().plan!
    usePlanStore.getState().regenerate()
    expect(usePlanStore.getState().plan!.id).toBe(before.id)
  })

  it('lee el historial guardado y descarta registros inválidos', async () => {
    const plan = usePlanStore.getState().plan!
    const good = {
      id: 'a',
      planId: plan.id,
      day: 0,
      title: 'x',
      date: '2026-12-01',
      setsDone: 1,
      totalSets: 1,
    }
    localStorage.setItem(
      'workout-planner',
      JSON.stringify({ state: { profile, plan, history: [good, { day: 'x' }, null] }, version: 1 }),
    )
    await usePlanStore.persist.rehydrate()
    expect(usePlanStore.getState().history).toEqual([good])
  })
})
