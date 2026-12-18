import { describe, expect, it } from 'vitest'
import { catalog } from '@/features/exercises/data/catalog'
import { LEVELS } from '@/features/exercises/domain/types'
import { DAYS, EMPHASES, GOALS, SEXES, type Profile } from '@/features/profile/profile.schema'
import { generateWeek } from './generateWeek'

const byId = new Map(catalog.map((e) => [e.id, e]))
const profile = (over: Partial<Profile> = {}): Profile => ({
  sex: 'male',
  heightCm: 175,
  weightKg: 75,
  level: 'intermediate',
  goal: 'hypertrophy',
  daysPerWeek: 4,
  emphasis: 'balanced',
  ...over,
})
const patterns = (w: ReturnType<typeof generateWeek>) =>
  w.days.flatMap((d) => d.items.map((i) => byId.get(i.exerciseId)!.pattern))

describe('generateWeek invariants', () => {
  for (const daysPerWeek of DAYS)
    for (const goal of GOALS)
      for (const level of LEVELS)
        for (const emphasis of EMPHASES)
          for (const sex of SEXES)
            it(`${daysPerWeek}d ${goal} ${level} ${emphasis} ${sex}`, () => {
              const p = profile({ daysPerWeek, goal, level, emphasis, sex })
              const week = generateWeek(p, catalog, 1)
              expect(week.days).toHaveLength(daysPerWeek)
              for (const day of week.days) {
                expect(day.items.length).toBeGreaterThanOrEqual(4)
                expect(day.items.length).toBeLessThanOrEqual(level === 'beginner' ? 6 : 7)
                const ids = day.items.map((i) => i.exerciseId)
                expect(new Set(ids).size).toBe(ids.length)
                const firstCore = day.items.findIndex(
                  (i) => byId.get(i.exerciseId)!.pattern === 'core',
                )
                if (firstCore >= 0)
                  expect(
                    day.items
                      .slice(firstCore)
                      .every((i) => byId.get(i.exerciseId)!.pattern === 'core'),
                  ).toBe(true)
                for (const item of day.items) {
                  const ex = byId.get(item.exerciseId)!
                  expect(LEVELS.indexOf(ex.minLevel)).toBeLessThanOrEqual(LEVELS.indexOf(level))
                  expect(item.sets).toBeGreaterThanOrEqual(2)
                  expect(item.reps).not.toBe('')
                  expect(item.restSec).toBeGreaterThan(0)
                }
              }
            })
})

describe('generateWeek behaviour', () => {
  it('is deterministic and varies with the seed', () => {
    const p = profile()
    expect(generateWeek(p, catalog, 7)).toEqual(generateWeek(p, catalog, 7))
    const distinct = new Set(
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((s) => JSON.stringify(generateWeek(p, catalog, s).days)),
    )
    expect(distinct.size).toBeGreaterThanOrEqual(2)
  })

  it('maps goals to params and cardio', () => {
    const strength = generateWeek(profile({ goal: 'strength' }), catalog, 1).days[0]!.items[0]!
    expect(strength.reps).toBe('3–5')
    expect(strength.restSec).toBe(180)
    expect(
      generateWeek(profile({ goal: 'fat_loss' }), catalog, 1).days.every((d) => d.cardio),
    ).toBe(true)
    expect(
      generateWeek(profile({ goal: 'hypertrophy' }), catalog, 1).days.some((d) => d.cardio),
    ).toBe(false)
  })

  it('avoids bodyweight-heavy moves when BMI >= 30', () => {
    for (const seed of [1, 2, 3, 4, 5]) {
      const week = generateWeek(
        profile({ heightCm: 170, weightKg: 100, daysPerWeek: 6 }),
        catalog,
        seed,
      )
      const names = week.days.flatMap((d) => d.items.map((i) => byId.get(i.exerciseId)!.name))
      expect(names).not.toContain('Dominadas')
      expect(names).not.toContain('Fondos en paralelas')
      expect(week.days[0]!.cardio).toBeUndefined()
    }
  })

  it('lower emphasis adds hip work', () => {
    const count = (emphasis: Profile['emphasis']) =>
      patterns(generateWeek(profile({ daysPerWeek: 3, emphasis }), catalog, 1)).filter(
        (p) => p === 'hip_extension' || p === 'hip_abduction',
      ).length
    expect(count('lower')).toBeGreaterThan(count('balanced'))
  })

  it('varies exercises between Torso A and Torso B', () => {
    const { days } = generateWeek(profile(), catalog, 1)
    const a = days.find((d) => d.title === 'Torso A')!.items.map((i) => i.exerciseId)
    const b = days.find((d) => d.title === 'Torso B')!.items.map((i) => i.exerciseId)
    expect(b.filter((id) => !a.includes(id)).length / b.length).toBeGreaterThanOrEqual(0.5)
  })
})
