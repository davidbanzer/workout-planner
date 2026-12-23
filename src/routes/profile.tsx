import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { toast } from 'sonner'
import { ThemePicker } from '@/components/ThemePicker'
import { Button } from '@/components/ui/button'
import { ProfileSummary, ProfileWizard } from '@/features/profile'
import { describeDays, usePlanStore } from '@/features/routine'

const STEPS = 6

export const Route = createFileRoute('/profile')({
  validateSearch: (s: Record<string, unknown>): { paso?: number } => {
    const paso = Number(s.paso)
    return Number.isInteger(paso) && paso >= 1 && paso <= STEPS ? { paso } : {}
  },
  component: Page,
})

function Page() {
  const profile = usePlanStore((s) => s.profile)
  const createPlan = usePlanStore((s) => s.createPlan)
  const { paso } = Route.useSearch()
  const navigate = Route.useNavigate()
  const [redo, setRedo] = useState(false)

  if (profile && paso === undefined && !redo) {
    return (
      <div className="mx-auto max-w-lg pt-2">
        <h1 className="text-5xl font-display md:text-6xl">Tu perfil</h1>
        <p className="mt-2 text-muted-foreground">
          Toca una respuesta para cambiarla. Tu rutina se arma de nuevo al guardar.
        </p>
        <div className="mt-6">
          <ProfileSummary profile={profile} onEdit={(p) => navigate({ search: { paso: p } })} />
        </div>
        <Button
          variant="secondary"
          className="mt-4 h-12 w-full rounded-2xl"
          onClick={() => setRedo(true)}
        >
          Responder todo de nuevo
        </Button>

        <section aria-labelledby="look" className="mt-10">
          <h2 id="look" className="text-2xl font-display">
            Apariencia
          </h2>
          <div className="mt-3">
            <ThemePicker />
          </div>
        </section>
      </div>
    )
  }

  return (
    <ProfileWizard
      key={paso}
      initial={profile}
      startStep={paso}
      single={Boolean(profile) && paso !== undefined}
      onCancel={() => navigate({ search: {} })}
      describeDays={describeDays}
      submitLabel={profile ? 'Guardar y actualizar rutina' : 'Crear mi rutina'}
      onDone={(p) => {
        createPlan(p)
        toast.success(profile ? 'Rutina actualizada' : 'Rutina creada', {
          description: `${p.daysPerWeek} días listos para entrenar.`,
        })
        navigate({ to: '/plan' })
      }}
    />
  )
}
