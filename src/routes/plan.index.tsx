import { createFileRoute } from '@tanstack/react-router'
import { NoPlan, usePlanStore, WeekView } from '@/features/routine'

export const Route = createFileRoute('/plan/')({ component: Page })

function Page() {
  const plan = usePlanStore((s) => s.plan)
  return plan ? <WeekView plan={plan} /> : <NoPlan />
}
