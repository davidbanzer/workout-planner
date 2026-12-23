import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Clock, ListChecks } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BodyMap, getExercise, MuscleMap, type Muscle } from '@/features/exercises'
import { Stat } from '../components/Stat'
import { summarizeDay } from '../domain/daySummary'
import { nextDay, toISODate } from '../domain/month'
import { usePlanStore } from '../usePlanStore'

const HERO_MUSCLES: Muscle[] = [
  'quads',
  'adductors',
  'abs',
  'obliques',
  'chest',
  'front_delts',
  'side_delts',
  'biceps',
  'forearms',
  'calves',
  'traps',
]

/** Inicio: sin plan invita a crearlo; con plan muestra la próxima sesión */
export function Home() {
  const plan = usePlanStore((s) => s.plan)
  const progress = usePlanStore((s) => s.progress)
  const history = usePlanStore((s) => s.history)
  const [now] = useState(() => new Date())
  const today = new Intl.DateTimeFormat('es', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now)
  if (!plan) return <Welcome />

  // La sesión en curso manda; si no hay, el primer día que falta en la semana del mes
  const next = nextDay(plan, history, toISODate(now))
  const dayIndex = progress?.planId === plan.id ? progress.day : next.day
  const day = plan.days[dayIndex]!
  const s = summarizeDay(day, getExercise)
  const doneSets =
    progress?.planId === plan.id && progress.day === dayIndex
      ? Object.values(progress.done).reduce((a, b) => a + b, 0)
      : 0

  return (
    <Hero
      intro={
        <>
          <p className="text-muted-foreground first-letter:uppercase">{today}</p>
          <h1 className="mt-2 text-[clamp(2.75rem,15vw,3.75rem)] font-display text-balance md:text-[min(4.5rem,13dvh)]">
            <span className="block text-muted-foreground">
              {doneSets ? 'Sigues con' : next.weekComplete ? 'Semana hecha, extra:' : 'Hoy toca'}
            </span>
            {day.title}
          </h1>
        </>
      }
      figure={
        <BodyMap
          primary={s.primary}
          secondary={s.secondary}
          glow
          animate
          className="absolute inset-0 grid-rows-[minmax(0,1fr)] *:size-full"
          style={{ viewTransitionName: `dia-${dayIndex}` }}
        />
      }
    >
      <div className="flex justify-center gap-2 text-sm md:justify-start">
        <Stat icon={ListChecks}>{day.items.length} ejercicios</Stat>
        <Stat icon={Clock}>{s.minutes} min</Stat>
      </div>
      <Button asChild size="lg" className="mt-5 h-14 w-full rounded-2xl text-base font-semibold">
        <Link to="/plan/$day" params={{ day: String(dayIndex + 1) }}>
          {doneSets
            ? `Continuar, llevas ${doneSets} ${doneSets === 1 ? 'serie' : 'series'}`
            : 'Empezar entrenamiento'}
          <ArrowRight aria-hidden />
        </Link>
      </Button>
    </Hero>
  )
}

function Welcome() {
  return (
    <Hero
      intro={
        <>
          <h1 className="text-[clamp(2.5rem,14vw,3.5rem)] font-display text-balance md:text-[min(4.5rem,13dvh)]">
            Entrena con un plan, no a ojo.
          </h1>
          <p className="mt-4 text-muted-foreground min-[360px]:text-lg">
            Respondes 6 preguntas y armamos tu semana con series, repeticiones y descansos. Si una
            máquina está ocupada, te mostramos otra que trabaja lo mismo.
          </p>
        </>
      }
      figure={
        <MuscleMap
          view="front"
          primary={HERO_MUSCLES}
          glow
          animate
          className="absolute inset-0 size-full"
        />
      }
    >
      <Button asChild size="lg" className="h-14 w-full rounded-2xl text-base font-semibold">
        <Link to="/profile">
          Crear mi rutina <ArrowRight aria-hidden />
        </Link>
      </Button>
    </Hero>
  )
}

/**
 * Pantalla de una sola vista: la figura toma el alto que sobra, así el botón queda siempre a mano.
 * Desde md, el texto y el botón van a la izquierda y la figura a la derecha.
 */
function Hero({
  intro,
  figure,
  children,
}: {
  intro: React.ReactNode
  figure: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-(--page-h) flex-col gap-5 md:grid md:grid-cols-2 md:gap-x-12 md:gap-y-6">
      <div className="pt-2 md:self-end">{intro}</div>
      <div className="relative max-h-96 min-h-36 flex-1 md:col-start-2 md:row-span-2 md:row-start-1 md:max-h-none">
        {figure}
      </div>
      <div className="mt-auto md:mt-0">{children}</div>
    </div>
  )
}
