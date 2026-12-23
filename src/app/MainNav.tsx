import { Link } from '@tanstack/react-router'
import { CalendarDays, Dumbbell, Home, User, type LucideIcon } from 'lucide-react'

const tabs: { to: '/' | '/plan' | '/exercises' | '/profile'; label: string; icon: LucideIcon }[] = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/plan', label: 'Semana', icon: CalendarDays },
  { to: '/exercises', label: 'Ejercicios', icon: Dumbbell },
  { to: '/profile', label: 'Perfil', icon: User },
]

/** Barra inferior en teléfono; riel lateral desde md (también con el teléfono acostado) */
export function MainNav() {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 h-(--nav-h) border-t bg-card pb-[env(safe-area-inset-bottom)] [view-transition-name:nav] md:top-0 md:right-auto md:h-auto md:w-(--rail-w) md:border-t-0 md:border-r md:pb-0 md:pl-[env(safe-area-inset-left)]"
    >
      <ul className="mx-auto grid h-full max-w-lg grid-cols-4 md:grid-cols-1 md:content-center md:gap-2">
        {tabs.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: to === '/' }}
              className="group flex h-full min-h-14 flex-col items-center justify-center gap-0.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:text-foreground data-[status=active]:text-primary"
            >
              <span className="rounded-full px-4 py-1 transition-transform group-focus-visible:ring-2 group-focus-visible:ring-ring group-active:scale-90 group-data-[status=active]:bg-primary/15 group-data-[status=active]:[view-transition-name:tab]">
                <Icon className="size-5" aria-hidden />
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
