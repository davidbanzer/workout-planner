import { createFileRoute } from '@tanstack/react-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const Route = createFileRoute('/exercise/$id')({ component: Page })

function Page() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Ejercicio</CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground">
        Acá vas a ver el detalle del ejercicio, su animación y alternativas.
      </CardContent>
    </Card>
  )
}
