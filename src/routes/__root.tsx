import { lazy, Suspense } from 'react'
import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { CalendarDays, Dumbbell, Home, User, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { UpdatePrompt } from '@/app/UpdatePrompt'
import { Toaster } from '@/components/ui/sonner'

const RouterDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-router-devtools').then((m) => ({
        default: m.TanStackRouterDevtools,
      })),
    )
  : () => null

const tabs: { to: '/' | '/plan' | '/exercises' | '/profile'; label: string; icon: LucideIcon }[] = [
  { to: '/', label: 'Inicio', icon: Home },
  { to: '/plan', label: 'Semana', icon: CalendarDays },
  { to: '/exercises', label: 'Ejercicios', icon: Dumbbell },
  { to: '/profile', label: 'Perfil', icon: User },
]

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootLayout() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col">
      <main className="flex-1 p-4 pb-24">
        <Outlet />
      </main>
      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)]"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-4">
          {tabs.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                activeOptions={{ exact: to === '/' }}
                activeProps={{ className: 'text-primary' }}
                inactiveProps={{ className: 'text-muted-foreground' }}
                className="flex min-h-14 flex-col items-center justify-center gap-1 text-xs font-medium"
              >
                <Icon className="size-5" aria-hidden />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Toaster position="top-center" />
      <UpdatePrompt />
      <Suspense>
        <RouterDevtools position="top-right" />
      </Suspense>
    </div>
  )
}

function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-16 text-center">
      <h1 className="text-2xl font-bold">Página no encontrada</h1>
      <p className="text-muted-foreground">
        Esta página no existe. Vuelve al inicio para seguir entrenando.
      </p>
      <Button asChild className="min-h-11">
        <Link to="/">Volver al inicio</Link>
      </Button>
    </div>
  )
}
