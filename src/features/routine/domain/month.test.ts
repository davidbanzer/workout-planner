import { describe, expect, it } from 'vitest'
import type { SessionLog, WeekPlan } from './types'
import { monthGrid, nextDay, toISODate, weekOf } from './month'

const plan = {
  id: 'p1',
  createdAt: '2026-12-01T10:00:00.000Z',
  startedOn: '2026-12-01',
  seed: 1,
  profile: {} as WeekPlan['profile'],
  days: [
    { title: 'A', items: [] },
    { title: 'B', items: [] },
    { title: 'C', items: [] },
  ],
} satisfies WeekPlan

const log = (day: number, date: string, planId = 'p1'): SessionLog => ({
  id: `${planId}-${day}-${date}`,
  planId,
  day,
  title: '',
  date,
  setsDone: 10,
  totalSets: 10,
})

describe('month', () => {
  it('toISODate usa la fecha local', () => {
    expect(toISODate(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05')
  })

  it('weekOf cuenta semanas desde el inicio del ciclo', () => {
    expect(weekOf(plan, '2026-12-01')).toBe(0)
    expect(weekOf(plan, '2026-12-07')).toBe(0)
    expect(weekOf(plan, '2026-12-08')).toBe(1)
    expect(weekOf(plan, '2026-12-29')).toBe(4)
    expect(weekOf(plan, '2026-11-20')).toBe(0) // antes del inicio no da negativo
  })

  it('monthGrid ubica cada sesión en su semana y día, e ignora otros planes', () => {
    const grid = monthGrid(plan, [
      log(0, '2026-12-01'),
      log(2, '2026-12-10'),
      log(1, '2026-12-02', 'otro'),
      log(0, '2027-02-01'), // fuera del ciclo
    ])
    expect(grid).toHaveLength(4)
    expect(grid[0]!.map(Boolean)).toEqual([true, false, false])
    expect(grid[1]!.map(Boolean)).toEqual([false, false, true])
  })

  it('nextDay sugiere el primer día que falta en la semana actual', () => {
    const history = [log(0, '2026-12-01'), log(2, '2026-12-03')]
    expect(nextDay(plan, history, '2026-12-04')).toMatchObject({
      day: 1,
      week: 0,
      weekComplete: false,
    })
    // la semana siguiente arranca de cero
    expect(nextDay(plan, history, '2026-12-08')).toMatchObject({ day: 0, week: 1 })
  })

  it('nextDay avisa semana y ciclo completos', () => {
    const history = [log(0, '2026-12-01'), log(1, '2026-12-02'), log(2, '2026-12-03')]
    expect(nextDay(plan, history, '2026-12-05')).toMatchObject({ day: 0, weekComplete: true })
    expect(nextDay(plan, [], '2026-12-30').cycleComplete).toBe(true)
  })
})
