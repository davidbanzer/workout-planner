import { useState } from 'react'
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer'
import {
  catalog,
  dominantView,
  equipmentLabel,
  findAlternatives,
  LevelMeter,
  MuscleMap,
  muscleLabel,
  type Exercise,
  type Level,
} from '@/features/exercises'
import { cn } from '@/lib/utils'

interface Props {
  /** Ejercicio a reemplazar; null = cerrado */
  exercise: Exercise | null
  level: Level
  /** Ejercicios que ya están en la sesión: no se ofrecen */
  exclude: string[]
  onClose: () => void
  onPick: (exerciseId: string, permanent: boolean) => void
}

export function SwapDrawer({ exercise, level, exclude, onClose, onPick }: Props) {
  const [permanent, setPermanent] = useState(false)
  const alternatives = exercise ? findAlternatives(exercise, catalog, { level, exclude }) : []

  return (
    <Drawer open={exercise !== null} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent className="mx-auto max-w-lg">
        <DrawerHeader className="text-left!">
          <DrawerTitle className="text-3xl font-display">¿Máquina ocupada?</DrawerTitle>
          <DrawerDescription>
            Estas opciones trabajan lo mismo que {exercise?.name.toLowerCase()}.
          </DrawerDescription>
        </DrawerHeader>

        <ul className="overflow-y-auto px-4">
          {alternatives.map(({ exercise: alt, shared, samePattern }) => (
            <li key={alt.id} className="border-b border-border/60 last:border-0">
              <button
                type="button"
                onClick={() => onPick(alt.id, permanent)}
                className="flex w-full items-center gap-4 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring active:opacity-70"
              >
                <div className="w-11 shrink-0 rounded-xl bg-card px-1.5 py-1">
                  <MuscleMap
                    view={dominantView(alt.primaryMuscles, alt.secondaryMuscles)}
                    primary={alt.primaryMuscles}
                    secondary={alt.secondaryMuscles}
                    className="stroke-card"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="leading-snug font-semibold">{alt.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {samePattern ? 'Trabaja' : 'Otro movimiento para'}{' '}
                    {shared.map((m) => muscleLabel[m].toLowerCase()).join(' y ')}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="text-xs text-muted-foreground">
                    {equipmentLabel[alt.equipment]}
                  </span>
                  <LevelMeter level={alt.minLevel} />
                </div>
              </button>
            </li>
          ))}
        </ul>

        <div className="border-t border-border p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          <button
            type="button"
            role="switch"
            aria-checked={permanent}
            onClick={() => setPermanent(!permanent)}
            className="flex w-full items-center gap-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="flex-1">
              <span className="block font-semibold">Guardar el cambio en mi rutina</span>
              <span className="block text-sm text-muted-foreground">
                {permanent
                  ? 'Se usará en las próximas semanas también.'
                  : 'Si no, el cambio vale solo para hoy.'}
              </span>
            </span>
            <span
              className={cn(
                'flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors',
                permanent ? 'bg-primary' : 'bg-border',
              )}
              aria-hidden
            >
              <span
                className={cn(
                  'size-6 rounded-full bg-foreground shadow transition-transform',
                  permanent && 'translate-x-5 bg-primary-foreground',
                )}
              />
            </span>
          </button>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
