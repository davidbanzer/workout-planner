import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

export function NoPlan() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-start gap-4 pt-12">
      <h1 className="text-5xl font-display">Todavía no tienes una rutina</h1>
      <p className="text-muted-foreground">
        Responde 6 preguntas y armamos tu semana según tu objetivo y tus días disponibles.
      </p>
      <Button asChild size="lg" className="h-14 w-full rounded-2xl text-base font-semibold">
        <Link to="/profile">Crear mi rutina</Link>
      </Button>
    </div>
  )
}
