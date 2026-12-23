import { createFileRoute } from '@tanstack/react-router'
import {
  EQUIPMENT,
  ExerciseList,
  MUSCLE_GROUPS,
  type Equipment,
  type MuscleGroupId,
} from '@/features/exercises'

interface Search {
  q?: string
  grupo?: MuscleGroupId
  equipo?: Equipment
}

const isIn = <T extends string>(list: readonly T[], v: unknown): v is T => list.includes(v as T)

export const Route = createFileRoute('/exercises')({
  // Los filtros viven en la URL: se pueden compartir y el botón atrás los respeta
  validateSearch: (s: Record<string, unknown>): Search => ({
    q: typeof s.q === 'string' && s.q ? s.q : undefined,
    grupo: isIn(
      MUSCLE_GROUPS.map((g) => g.id),
      s.grupo,
    )
      ? s.grupo
      : undefined,
    equipo: isIn(EQUIPMENT, s.equipo) ? s.equipo : undefined,
  }),
  component: Page,
})

function Page() {
  const navigate = Route.useNavigate()
  return (
    <ExerciseList
      filters={Route.useSearch()}
      // Sin transición de pantalla: filtrar mientras se escribe tiene que ser inmediato
      onFiltersChange={(search) => navigate({ search, replace: true, viewTransition: false })}
    />
  )
}
