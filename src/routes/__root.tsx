import { lazy, Suspense } from 'react'
import { createRootRoute, Link, Outlet } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { MainNav } from '@/app/MainNav'
import { UpdatePrompt } from '@/app/UpdatePrompt'
import { Toaster } from '@/components/ui/sonner'

const RouterDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-router-devtools').then((m) => ({
        default: m.TanStackRouterDevtools,
      })),
    )
  : () => null

export const Route = createRootRoute({
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootLayout() {
  return (
    <div className="overflow-x-clip md:pl-(--rail-w)">
      <main className="mx-auto max-w-lg p-4 pb-[calc(var(--nav-h)+1.5rem)] md:max-w-4xl md:px-8">
        <Outlet />
      </main>
      <MainNav />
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
