import { useCallback, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { Check, ChevronLeft, Clock, Flame, HeartPulse, ListChecks, Trophy } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { BodyMap, getExercise, type Exercise } from '@/features/exercises'
import { useReducedMotion } from '@/lib/useReducedMotion'
import { cn } from '@/lib/utils'
import { ExerciseItem } from '../components/ExerciseItem'
import { RestTimer, type Rest } from '../components/RestTimer'
import { Stat } from '../components/Stat'
import { SwapDrawer } from '../components/SwapDrawer'
import { nextPending, summarizeDay } from '../domain/daySummary'
import type { WeekPlan } from '../domain/types'
import { usePlanStore } from '../usePlanStore'

const itemId = (i: number) => `ejercicio-${i + 1}`

interface Props {
  plan: WeekPlan
  /** 0-based */
  dayIndex: number
}

export function DayView({ plan, dayIndex }: Props) {
  const progress = usePlanStore((s) => s.progress)
  const toggleSet = usePlanStore((s) => s.toggleSet)
  const swapExercise = usePlanStore((s) => s.swapExercise)
  const finishSession = usePlanStore((s) => s.finishSession)
  const navigate = useNavigate()
  const reduced = useReducedMotion()
  const [rest, setRest] = useState<Rest | null>(null)
  const [swapping, setSwapping] = useState<{ item: number; exercise: Exercise } | null>(null)
  const onRestChange = useCallback((r: Rest | null) => setRest(r), [])

  const session = progress?.planId === plan.id && progress.day === dayIndex ? progress : undefined
  const swaps = session?.swaps ?? {}
  // El día tal como se entrena hoy: con los cambios por máquina ocupada aplicados
  const base = plan.days[dayIndex]!
  const day = {
    ...base,
    items: base.items.map((it, i) => ({ ...it, exerciseId: swaps[i] ?? it.exerciseId })),
  }
  const summary = summarizeDay(day, getExercise)
  const doneFor = (i: number) => session?.done[i] ?? 0
  const sets = day.items.map((it) => it.sets)
  const done = day.items.map((_, i) => doneFor(i))
  // El último que se tocó sigue siendo el actual hasta terminarlo; si no, el primero pendiente
  const [last, setLast] = useState(0)
  const current = done[last]! < sets[last]! ? last : nextPending(sets, done, last)

  function onFinish() {
    finishSession(dayIndex)
    setRest(null)
    toast.success(`${day.title} guardado en tu mes`, {
      description: complete ? 'Sesión completa.' : `${doneSets} de ${totalSets} series.`,
    })
    void navigate({ to: '/plan' })
  }

  function onSwap(exerciseId: string, permanent: boolean) {
    if (!swapping) return
    const before = usePlanStore.getState()
    swapExercise(dayIndex, swapping.item, exerciseId, permanent)
    setSwapping(null)
    toast(`Cambiado por ${getExercise(exerciseId)?.name}`, {
      description: permanent ? 'Guardado en tu rutina.' : 'Solo para hoy.',
      action: {
        label: 'Deshacer',
        onClick: () => usePlanStore.setState({ plan: before.plan, progress: before.progress }),
      },
    })
  }
  const totalSets = day.items.reduce((n, it) => n + it.sets, 0)
  const doneSets = day.items.reduce((n, it, i) => n + Math.min(doneFor(i), it.sets), 0)
  const complete = doneSets === totalSets

  function onSet(i: number, setIdx: number) {
    const item = day.items[i]!
    const marking = setIdx >= doneFor(i)
    toggleSet(dayIndex, i, setIdx)
    setLast(i)
    const finished = marking && setIdx + 1 >= item.sets
    const nextIdx = finished ? nextPending(sets, done, i) : i
    if (!marking || nextIdx < 0) return setRest(null)
    if (finished) {
      document
        .getElementById(itemId(nextIdx))
        ?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
    }
    const nextSet = finished ? doneFor(nextIdx) + 1 : setIdx + 2
    setRest({
      endsAt: Date.now() + item.restSec * 1000,
      total: item.restSec,
      next: `serie ${nextSet} de ${getExercise(day.items[nextIdx]!.exerciseId)?.name}`,
    })
  }

  return (
    <article className={cn(rest && 'pb-36')}>
      <Link
        to="/plan"
        className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full pr-3 pl-1 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-5" aria-hidden /> Tu semana
      </Link>

      <header className="mt-2 flex items-end gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-muted-foreground">
            Día {dayIndex + 1} de {plan.days.length}
          </p>
          <h1 className="mt-1 text-5xl font-display text-balance md:text-6xl">{day.title}</h1>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <Stat icon={ListChecks}>{day.items.length} ejercicios</Stat>
            <Stat icon={Clock}>{summary.minutes} min aprox.</Stat>
          </div>
        </div>
        <BodyMap
          primary={summary.primary}
          secondary={summary.secondary}
          className="w-28 shrink-0 min-[400px]:w-32 md:w-40"
          style={{ viewTransitionName: `dia-${dayIndex}` }}
        />
      </header>

      {/* Queda fijo arriba: el avance se ve en cualquier punto de la lista */}
      <div className="sticky top-0 z-20 -mx-4 mt-3 bg-background/90 px-4 py-3 backdrop-blur md:-mx-8 md:px-8">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Series hechas</span>
          <span className="font-semibold tabular-nums">
            {doneSets} de {totalSets}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-border">
          <div
            className="h-full origin-left rounded-full bg-primary transition-transform duration-500 ease-out"
            style={{ transform: `scaleX(${doneSets / totalSets})` }}
          />
        </div>
      </div>

      <Block icon={Flame} title="Calentamiento, 5 min">
        Cinta o bici suave y después una serie liviana del primer ejercicio.
      </Block>

      <ol className="mt-4 grid gap-3 md:grid-cols-2">
        {day.items.map((item, i) => (
          <ExerciseItem
            key={`${i}-${item.exerciseId}`}
            id={itemId(i)}
            item={item}
            index={i}
            done={done[i]!}
            current={i === current}
            swapped={i in swaps}
            onSet={(s) => onSet(i, s)}
            onSwap={(exercise) => setSwapping({ item: i, exercise })}
          />
        ))}
      </ol>

      {day.cardio && (
        <Block icon={HeartPulse} title={`Cardio, ${day.cardio.minutes} min`}>
          {day.cardio.note}
        </Block>
      )}

      {complete && (
        <div
          role="status"
          className="mt-6 flex animate-in items-center gap-4 rounded-3xl bg-primary p-5 text-primary-foreground zoom-in-95 fade-in"
        >
          <Trophy className="size-8 shrink-0" aria-hidden />
          <div>
            <p className="text-3xl font-display">Día completo</p>
            <p className="text-sm opacity-80">
              Hiciste las {totalSets} series. Toca estirar e hidratarse.
            </p>
          </div>
        </div>
      )}

      {doneSets > 0 && (
        <Button
          size="lg"
          variant={complete ? 'default' : 'secondary'}
          className="mt-4 h-14 w-full rounded-2xl text-base font-semibold"
          onClick={onFinish}
        >
          <Check aria-hidden />
          {complete ? 'Terminar entrenamiento' : `Terminar con ${doneSets} de ${totalSets} series`}
        </Button>
      )}

      {rest && <RestTimer rest={rest} onChange={onRestChange} />}

      <SwapDrawer
        exercise={swapping?.exercise ?? null}
        level={plan.profile.level}
        exclude={day.items.map((it) => it.exerciseId)}
        onClose={() => setSwapping(null)}
        onPick={onSwap}
      />
    </article>
  )
}

function Block({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Clock
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="mt-3 flex gap-3 rounded-3xl border border-dashed border-border p-4">
      <Icon className="mt-0.5 size-5 shrink-0 text-highlight" aria-hidden />
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted-foreground">{children}</p>
      </div>
    </div>
  )
}
