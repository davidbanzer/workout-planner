import { createFileRoute } from '@tanstack/react-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const Route = createFileRoute('/plan/')({ component: Page })

function Page() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tu semana</CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground">
        Acá vas a ver tu plan semanal guardado.
      </CardContent>
    </Card>
  )
}
