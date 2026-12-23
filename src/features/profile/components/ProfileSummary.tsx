import { ChevronRight } from 'lucide-react'
import { levelLabel } from '@/features/exercises'
import type { Profile } from '../domain/profile.schema'
import { emphasisLabel, goalLabel } from '../labels'

interface Props {
  profile: Profile
  /** Abre el asistente en el paso de esa respuesta (1..n) */
  onEdit: (step: number) => void
}

export function ProfileSummary({ profile: p, onEdit }: Props) {
  const rows: [string, string][] = [
    ['Sexo', p.sex === 'female' ? 'Mujer' : 'Hombre'],
    ['Altura y peso', `${p.heightCm} cm, ${p.weightKg} kg`],
    ['Experiencia', levelLabel[p.level]],
    ['Objetivo', goalLabel[p.goal]],
    ['Días por semana', String(p.daysPerWeek)],
    ['Zona a priorizar', emphasisLabel[p.emphasis]],
  ]
  return (
    <ul className="divide-y divide-border/60 overflow-hidden rounded-3xl bg-card">
      {rows.map(([label, value], i) => (
        <li key={label}>
          <button
            type="button"
            onClick={() => onEdit(i + 1)}
            className="flex min-h-16 w-full items-center gap-3 px-4 text-left outline-none focus-visible:bg-accent"
            aria-label={`Cambiar ${label.toLowerCase()}: ${value}`}
          >
            <span className="flex-1 text-muted-foreground">{label}</span>
            <span className="font-semibold">{value}</span>
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  )
}
