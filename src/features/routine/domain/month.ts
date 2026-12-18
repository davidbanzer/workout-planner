import type { SessionLog, WeekPlan } from './types'

/** La semana del plan se repite este número de semanas: un mes de entrenamiento */
export const CYCLE_WEEKS = 4

/** Fecha local YYYY-MM-DD (no UTC: entrenar a las 23 h cuenta para ese día) */
export const toISODate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const DAY_MS = 86_400_000
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T12:00:00`) - Date.parse(`${from}T12:00:00`)) / DAY_MS)

/** Día en que arrancó el ciclo del plan */
export const cycleStart = (plan: WeekPlan) => plan.startedOn ?? toISODate(new Date(plan.createdAt))

/** Semana del ciclo (0-based) a la que pertenece una fecha; puede pasar de CYCLE_WEEKS - 1 */
export const weekOf = (plan: WeekPlan, date: string) =>
  Math.max(0, Math.floor(daysBetween(cycleStart(plan), date) / 7))

/** Grilla semanas × días del ciclo: la sesión hecha en cada casilla, si hay */
export function monthGrid(plan: WeekPlan, history: readonly SessionLog[]) {
  const grid = Array.from({ length: CYCLE_WEEKS }, () =>
    Array<SessionLog | undefined>(plan.days.length).fill(undefined),
  )
  for (const s of history) {
    if (s.planId !== plan.id) continue
    const row = grid[weekOf(plan, s.date)]
    if (row && s.day < row.length) row[s.day] ??= s
  }
  return grid
}

/** Próximo día a entrenar: el primero que falta en la semana actual del ciclo */
export function nextDay(plan: WeekPlan, history: readonly SessionLog[], today: string) {
  const week = weekOf(plan, today)
  const done = new Set(
    history.filter((s) => s.planId === plan.id && weekOf(plan, s.date) === week).map((s) => s.day),
  )
  const day = plan.days.findIndex((_, i) => !done.has(i))
  return {
    /** Si la semana está completa, vuelve al día 1 para quien quiera entrenar igual */
    day: day === -1 ? 0 : day,
    week,
    weekComplete: day === -1,
    cycleComplete: week >= CYCLE_WEEKS,
  }
}
