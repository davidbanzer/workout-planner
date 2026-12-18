import { createFileRoute, Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <section className="flex flex-col items-start gap-4 pt-12">
      <h1 className="text-3xl font-bold tracking-tight">Workout Planner</h1>
      <p className="text-muted-foreground">
        Generá tu rutina de gimnasio según tu objetivo y los días que podés entrenar.
      </p>
      <Button asChild size="lg" className="min-h-11">
        <Link to="/profile">Crear mi rutina</Link>
      </Button>
    </section>
  )
}
