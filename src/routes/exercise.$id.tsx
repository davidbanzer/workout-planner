import { createFileRoute, notFound } from '@tanstack/react-router'
import { ExerciseDetail, getExercise } from '@/features/exercises'

export const Route = createFileRoute('/exercise/$id')({
  loader: ({ params }) => {
    const exercise = getExercise(params.id)
    if (!exercise) throw notFound()
    return exercise
  },
  component: Page,
})

function Page() {
  return <ExerciseDetail exercise={Route.useLoaderData()} />
}
