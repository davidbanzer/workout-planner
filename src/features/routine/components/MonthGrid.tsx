import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CYCLE_WEEKS, monthGrid } from '../domain/month'
import type { SessionLog, WeekPlan } from '../domain/types'

interface Props {
  plan: WeekPlan
  history: SessionLog[]
  /** Semana actual del ciclo (0-based) */
  week: number
  /** Día sugerido para hoy, o -1 */
  next: number
}

/** Las 4 semanas del mes × los días de la rutina: se llena a medida que entrenas */
export function MonthGrid({ plan, history, week, next }: Props) {
  const grid = monthGrid(plan, history)
  const done = grid.flat().filter(Boolean).length
  return (
    <section aria-labelledby="month" className="rounded-3xl bg-card p-4">
      <div className="flex items-baseline justify-between">
        <h2 id="month" className="text-2xl font-display">
          Semana {Math.min(week + 1, CYCLE_WEEKS)} de {CYCLE_WEEKS}
        </h2>
        <p className="text-sm text-muted-foreground tabular-nums">
          {done} de {grid.flat().length} sesiones
        </p>
      </div>
      <table className="mt-3 w-full table-fixed border-separate border-spacing-1.5">
        <caption className="sr-only">Sesiones hechas por semana y día</caption>
        <thead>
          <tr>
            <th scope="col" className="w-8">
              <span className="sr-only">Semana</span>
            </th>
            {plan.days.map((d, i) => (
              <th
                key={i}
                scope="col"
                className="text-xs font-medium text-muted-foreground"
                title={d.title}
              >
                {i + 1}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.map((row, w) => (
            <tr key={w}>
              <th
                scope="row"
                className={cn(
                  'w-8 text-left text-xs font-medium',
                  w === week ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                S{w + 1}
              </th>
              {row.map((log, d) => {
                const isNext = w === week && d === next
                return (
                  <td key={d} className="p-0">
                    <span
                      className={cn(
                        'flex h-9 items-center justify-center rounded-xl',
                        log
                          ? 'bg-primary text-primary-foreground'
                          : w < week
                            ? 'bg-border/40'
                            : 'bg-background',
                        isNext && 'ring-2 ring-primary ring-inset',
                      )}
                    >
                      {log && (
                        <Check
                          className="size-4 animate-in duration-300 zoom-in-0"
                          strokeWidth={3}
                          aria-hidden
                        />
                      )}
                      <span className="sr-only">
                        {plan.days[d]!.title}: {log ? 'hecho' : isNext ? 'te toca' : 'pendiente'}
                      </span>
                    </span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
