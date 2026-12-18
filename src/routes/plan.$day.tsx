import { createFileRoute } from '@tanstack/react-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const Route = createFileRoute('/plan/$day')({ component: Page })

function Page() {
  const { day } = Route.useParams()
  return (
    <Card>
      <CardHeader>
        <CardTitle>Rutina del día: {day}</CardTitle>
      </CardHeader>
      <CardContent className="text-muted-foreground">
        Acá vas a ver los ejercicios de este día.
      </CardContent>
    </Card>
  )
}
