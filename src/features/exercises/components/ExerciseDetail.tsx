import { Link } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'
import { cn } from '@/lib/utils'
import { catalog } from '../data/catalog'
import { findAlternatives } from '../domain/findAlternatives'
import type { Exercise, Muscle } from '../domain/types'
import { equipmentLabel, levelLabel, muscleLabel, patternLabel } from '../labels'
import { ExerciseAnimation } from './ExerciseAnimation'
import { ExerciseRow } from './ExerciseRow'
import { LevelMeter } from './LevelMeter'
import { MuscleMap } from './MuscleMap'

export function ExerciseDetail({ exercise: e }: { exercise: Exercise }) {
  const alternatives = findAlternatives(e, catalog).slice(0, 4)
  return (
    <article className="pb-6">
      <Link
        to="/exercises"
        className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-full pr-3 pl-1 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-5" aria-hidden /> Ejercicios
      </Link>

      <h1 className="mt-2 text-[2.75rem] font-display text-balance">{e.name}</h1>

      <ExerciseAnimation exercise={e} className="mt-6 w-full rounded-3xl bg-card px-4 pt-2 pb-1" />

      <figure className="mt-6">
        <div className="grid grid-cols-2 gap-6 px-12">
          {(['front', 'back'] as const).map((view) => (
            <MuscleMap
              key={view}
              view={view}
              primary={e.primaryMuscles}
              secondary={e.secondaryMuscles}
              glow
            />
          ))}
        </div>
        <figcaption className="mt-4 flex justify-center gap-5 text-sm text-muted-foreground">
          <Legend className="bg-primary">Principal</Legend>
          {e.secondaryMuscles.length > 0 && <Legend className="bg-primary/35">Secundario</Legend>}
        </figcaption>
      </figure>

      <dl className="mt-6 grid grid-cols-3 divide-x divide-border border-y border-border py-4 text-center">
        <Fact term="Equipo">{equipmentLabel[e.equipment]}</Fact>
        <Fact term="Movimiento">{patternLabel[e.pattern]}</Fact>
        <Fact term="Nivel">
          <span className="inline-flex items-center gap-1.5">
            <LevelMeter level={e.minLevel} />
            {levelLabel[e.minLevel]}
          </span>
        </Fact>
      </dl>

      <section className="mt-8" aria-labelledby="how">
        <h2 id="how" className="text-3xl font-display">
          Cómo hacerlo
        </h2>
        <ol className="mt-4 space-y-4">
          {e.cues.map((cue, i) => (
            <li key={cue} className="flex gap-4">
              <span className="w-6 shrink-0 text-3xl font-display text-primary tabular-nums">
                {i + 1}
              </span>
              <p className="pt-1 leading-relaxed">{cue}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8" aria-labelledby="muscles">
        <h2 id="muscles" className="text-3xl font-display">
          Músculos que trabaja
        </h2>
        <MuscleTags muscles={e.primaryMuscles} className="bg-primary/15 text-primary" />
        {e.secondaryMuscles.length > 0 && (
          <MuscleTags
            muscles={e.secondaryMuscles}
            className="bg-secondary text-secondary-foreground"
          />
        )}
      </section>
      <section className="mt-8" aria-labelledby="alternatives">
        <h2 id="alternatives" className="text-3xl font-display">
          Si la máquina está ocupada
        </h2>
        <p className="mt-1 text-muted-foreground">Trabajan lo mismo con otro equipo o variante.</p>
        <ul className="mt-2">
          {alternatives.map((a) => (
            <ExerciseRow key={a.exercise.id} exercise={a.exercise} />
          ))}
        </ul>
      </section>
    </article>
  )
}

function Fact({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 px-2">
      <dt className="text-xs text-muted-foreground">{term}</dt>
      <dd className="text-sm font-semibold">{children}</dd>
    </div>
  )
}

function Legend({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={cn('size-2.5 rounded-full', className)} aria-hidden />
      {children}
    </span>
  )
}

function MuscleTags({ muscles, className }: { muscles: readonly Muscle[]; className: string }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {muscles.map((m) => (
        <li key={m} className={cn('rounded-full px-3 py-1.5 text-sm font-medium', className)}>
          {muscleLabel[m]}
        </li>
      ))}
    </ul>
  )
}
