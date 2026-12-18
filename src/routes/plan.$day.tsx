import { createFileRoute, Navigate } from '@tanstack/react-router'
import { DayView, NoPlan, usePlanStore } from '@/features/routine'

export const Route = createFileRoute('/plan/$day')({ component: Page })

function Page() {
  const plan = usePlanStore((s) => s.plan)
  const day = Number(Route.useParams().day)
  if (!plan) return <NoPlan />
  // URL con un día que no existe en este plan (p. ej. pasó de 5 a 3 días): volver a la semana
  if (!Number.isInteger(day) || day < 1 || day > plan.days.length) return <Navigate to="/plan" />
  return <DayView key={`${plan.id}-${day}`} plan={plan} dayIndex={day - 1} />
}
