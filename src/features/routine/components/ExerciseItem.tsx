import { Link } from '@tanstack/react-router'
import { ArrowLeftRight, Check } from 'lucide-react'
import { ExerciseAnimation, getExercise, muscleLabel, type Exercise } from '@/features/exercises'
import { cn } from '@/lib/utils'
import type { PlannedExercise } from '../domain/types'

interface Props {
  /** Para poder llevar la pantalla hasta este ejercicio */
  id: string
  item: PlannedExercise
  index: number
  done: number
  /** El que toca ahora: se destaca */
  current: boolean
  swapped: boolean
  onSet: (set: number) => void
  onSwap: (exercise: Exercise) => void
}

/** Tarjeta de un ejercicio del día: técnica, series para marcar y cambio por máquina ocupada */
export function ExerciseItem({ id, item, index, done, current, swapped, onSet, onSwap }: Props) {
  const ex = getExercise(item.exerciseId)
  if (!ex) return null
  const finished = done >= item.sets
  return (
    <li
      id={id}
      aria-current={current ? 'step' : undefined}
      className={cn(
        'flex flex-col justify-between gap-4 rounded-3xl border-2 bg-card p-4 transition-colors duration-300',
        current ? 'border-primary' : finished ? 'border-primary/25' : 'border-transparent',
      )}
    >
      <div className="flex gap-4">
        <div className="relative w-20 shrink-0 self-start">
          <ExerciseAnimation
            exercise={ex}
            className="rounded-2xl bg-background [--surface:var(--background)]"
          />
          <span
            className={cn(
              'absolute -top-1.5 -left-1.5 grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums ring-2 ring-card transition-colors',
              finished ? 'bg-primary text-primary-foreground' : 'bg-secondary',
            )}
            aria-hidden
          >
            {finished ? (
              <Check className="size-3.5 animate-in duration-200 zoom-in-0" strokeWidth={3} />
            ) : (
              index + 1
            )}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <Link
            to="/exercise/$id"
            params={{ id: ex.id }}
            className="leading-snug font-semibold underline-offset-4 hover:underline"
          >
            {ex.name}
          </Link>
          <p className="text-sm text-muted-foreground">
            {ex.primaryMuscles.map((m) => muscleLabel[m]).join(', ')}
          </p>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-3">
            <span className="text-3xl font-display whitespace-nowrap tabular-nums">
              {item.sets} × {item.reps}
            </span>
            <span className="text-xs whitespace-nowrap text-muted-foreground">
              Descanso {item.restSec} s
            </span>
          </p>
          {swapped && (
            <p className="mt-1 inline-flex rounded-full bg-highlight/15 px-2 py-0.5 text-xs font-medium text-highlight">
              Cambiado solo hoy
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label={`Series de ${ex.name}`}>
          {Array.from({ length: item.sets }, (_, s) => {
            const isDone = s < done
            return (
              <button
                key={s}
                type="button"
                aria-pressed={isDone}
                aria-label={`Serie ${s + 1}`}
                onClick={() => onSet(s)}
                className={cn(
                  'grid size-11 place-items-center rounded-full border-2 font-semibold tabular-nums transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-90',
                  isDone
                    ? 'border-primary bg-primary text-primary-foreground'
                    : current && s === done
                      ? 'border-primary text-foreground'
                      : 'border-border text-muted-foreground',
                )}
              >
                {isDone ? (
                  <Check className="size-5 animate-in duration-200 zoom-in-50" strokeWidth={3} />
                ) : (
                  s + 1
                )}
              </button>
            )
          })}
        </div>
        {!finished && (
          <button
            type="button"
            onClick={() => onSwap(ex)}
            className="ml-auto flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-highlight transition-transform outline-none hover:bg-highlight/10 focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
            aria-label={`Máquina ocupada: cambiar ${ex.name}`}
            title="Máquina ocupada"
          >
            <ArrowLeftRight className="size-4" aria-hidden /> Cambiar
          </button>
        )}
      </div>
    </li>
  )
}
