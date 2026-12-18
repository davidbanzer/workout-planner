import { createFileRoute } from '@tanstack/react-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const Route = createFileRoute('/profile')({ component: Page })

function Page() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Perfil</CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground">
        Acá vas a cargar tu género, altura, peso, objetivo y días de entrenamiento.
      </CardContent>
    </Card>
  )
}
