import { Link } from '@tanstack/react-router'
import { dominantView } from '../domain/muscleView'
import type { Exercise } from '../domain/types'
import { equipmentLabel, muscleLabel } from '../labels'
import { LevelMeter } from './LevelMeter'
import { MuscleMap } from './MuscleMap'

export function ExerciseRow({ exercise: e }: { exercise: Exercise }) {
  return (
    <li className="border-b border-border/60 last:border-0">
      <Link
        to="/exercise/$id"
        params={{ id: e.id }}
        className="-mx-2 flex items-center gap-4 rounded-2xl px-2 py-3 transition outline-none hover:bg-card focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] active:bg-card"
      >
        <div className="w-12 shrink-0 rounded-xl bg-card px-1.5 py-1">
          <MuscleMap
            view={dominantView(e.primaryMuscles, e.secondaryMuscles)}
            primary={e.primaryMuscles}
            secondary={e.secondaryMuscles}
            className="stroke-card"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="leading-snug font-semibold">{e.name}</p>
          <p className="truncate text-sm text-muted-foreground">
            {e.primaryMuscles.map((m) => muscleLabel[m]).join(', ')}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span className="text-xs text-muted-foreground">{equipmentLabel[e.equipment]}</span>
          <LevelMeter level={e.minLevel} />
        </div>
      </Link>
    </li>
  )
}
