import { beforeEach, describe, expect, it } from 'vitest'
import type { Profile } from '@/features/profile/profile.schema'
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
