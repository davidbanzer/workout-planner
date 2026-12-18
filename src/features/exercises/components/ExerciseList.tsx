import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { catalog } from '../data/catalog'
import { filterExercises } from '../domain/filterExercises'
import { EQUIPMENT, type Equipment } from '../domain/types'
import { equipmentLabel, MUSCLE_GROUPS, type MuscleGroupId } from '../labels'
import { ExerciseRow } from './ExerciseRow'

export interface CatalogFilters {
  q?: string
  grupo?: MuscleGroupId
  equipo?: Equipment
}

interface Props {
  filters: CatalogFilters
  onFiltersChange: (next: CatalogFilters) => void
}

const equipmentInCatalog = EQUIPMENT.filter((eq) => catalog.some((e) => e.equipment === eq))

export function ExerciseList({ filters, onFiltersChange }: Props) {
  const { q, grupo, equipo } = filters
  const muscles = MUSCLE_GROUPS.find((g) => g.id === grupo)?.muscles
  const results = filterExercises(catalog, { q, muscles, equipment: equipo })
  const filtered = Boolean(q || grupo || equipo)
  const set = (patch: CatalogFilters) => onFiltersChange({ ...filters, ...patch })

  return (
    <div>
      <header className="pt-6 pb-4">
        <h1 className="text-5xl font-display">Ejercicios</h1>
        <p className="mt-2 text-muted-foreground" aria-live="polite">
          {filtered
            ? `${results.length} de ${catalog.length} ejercicios`
            : `${catalog.length} ejercicios con máquina, polea, mancuernas y peso corporal`}
        </p>
      </header>

      <div className="sticky top-0 z-10 -mx-4 space-y-3 bg-background/90 px-4 pt-2 pb-3 backdrop-blur">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            value={q ?? ''}
            onChange={(e) => set({ q: e.target.value || undefined })}
            placeholder="Buscar por nombre"
            aria-label="Buscar ejercicio"
            className="h-11 rounded-full bg-card pl-9 text-base"
          />
        </div>
        <ChipRow label="Grupo muscular">
          {MUSCLE_GROUPS.map((g) => (
            <Chip
              key={g.id}
              pressed={grupo === g.id}
              onClick={() => set({ grupo: grupo === g.id ? undefined : g.id })}
            >
              {g.label}
            </Chip>
          ))}
        </ChipRow>
        <ChipRow label="Equipo">
          {equipmentInCatalog.map((eq) => (
            <Chip
              key={eq}
              variant="quiet"
              pressed={equipo === eq}
              onClick={() => set({ equipo: equipo === eq ? undefined : eq })}
            >
              {equipmentLabel[eq]}
            </Chip>
          ))}
        </ChipRow>
      </div>

      {results.length ? (
        <ul>
          {results.map((e) => (
            <ExerciseRow key={e.id} exercise={e} />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-start gap-3 py-12">
          <p className="text-lg font-semibold">Ningún ejercicio coincide con esos filtros.</p>
          <p className="text-muted-foreground">Prueba con otra palabra o quita algún filtro.</p>
          <Button variant="outline" className="min-h-11" onClick={() => onFiltersChange({})}>
            <X aria-hidden /> Quitar filtros
          </Button>
        </div>
      )}
    </div>
  )
}

function ChipRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="-mx-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4"
    >
      {children}
    </div>
  )
}

function Chip({
  pressed,
  variant = 'solid',
  ...props
}: React.ComponentProps<'button'> & { pressed: boolean; variant?: 'solid' | 'quiet' }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        'h-9 shrink-0 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
        pressed
          ? variant === 'solid'
            ? 'border-primary bg-primary text-primary-foreground'
            : 'border-primary text-primary'
          : 'border-border bg-card text-muted-foreground',
      )}
      {...props}
    />
  )
}
