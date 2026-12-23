import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { catalog } from '@/features/exercises/data/catalog'
import { profileSchema, type Profile } from '@/features/profile/domain/profile.schema'
import { generateWeek } from './domain/generateWeek'
import { toISODate } from './domain/month'
import type { SessionLog, WeekPlan } from './domain/types'

/** Series hechas en el día que se está entrenando */
export interface SessionProgress {
  planId: string
  day: number
  /** índice del ejercicio en el día → series completadas */
  done: Record<number, number>
  /** Cambios solo para esta sesión (máquina ocupada): índice → id del ejercicio que lo reemplaza */
  swaps?: Record<number, string>
}

interface PlanState {
  profile?: Profile
  plan?: WeekPlan
  progress?: SessionProgress
  /** Sesiones terminadas, la más reciente primero */
  history: SessionLog[]
  /** Registra el día como hecho hoy y limpia el progreso */
  finishSession: (day: number) => void
  /** Vuelve a empezar las 4 semanas con la misma rutina */
  restartCycle: () => void
  /** Marca la serie `set` (0-based); tocar una ya hecha la desmarca junto con las siguientes */
  toggleSet: (day: number, item: number, set: number) => void
  /** Reemplaza un ejercicio del día: solo en la sesión de hoy o en la rutina guardada */
  swapExercise: (day: number, item: number, exerciseId: string, permanent: boolean) => void
  /** Guarda el perfil y arma una semana nueva para él */
  createPlan: (profile: Profile) => void
  /** Misma estructura, otros ejercicios; sigue en el mismo ciclo del mes */
  regenerate: () => void
}

const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0] ?? 1

const build = (profile: Profile): WeekPlan => ({
  ...generateWeek(profile, catalog, newSeed()),
  id: crypto.randomUUID(),
  createdAt: new Date().toISOString(),
})

type Persisted = Pick<PlanState, 'profile' | 'plan' | 'progress' | 'history'>

const isLog = (l: Partial<SessionLog> | null): l is SessionLog =>
  typeof l?.planId === 'string' &&
  typeof l.day === 'number' &&
  typeof l.date === 'string' &&
  /^\d{4}-\d{2}-\d{2}$/.test(l.date)

/** localStorage es entrada no confiable: lo que no valida se descarta y se vuelve a empezar */
function readPersisted(raw: unknown): Persisted {
  const s = (raw ?? {}) as Partial<Persisted>
  const profile = profileSchema.safeParse(s.profile)
  const history = Array.isArray(s.history) ? s.history.filter(isLog) : []
  if (!profile.success) return { history }
  const plan = s.plan
  const planOk =
    plan &&
    Array.isArray(plan.days) &&
    profileSchema.safeParse(plan.profile).success &&
    plan.days.every((d) => Array.isArray(d?.items))
  const progress = s.progress
  const progressOk =
    planOk && progress?.planId === plan.id && typeof progress.done === 'object' && progress.done
  return {
    profile: profile.data,
    plan: planOk ? plan : undefined,
    progress: progressOk ? progress : undefined,
    history,
  }
}

export const usePlanStore = create<PlanState>()(
  persist(
    (set, get) => ({
      history: [],
      finishSession: (day) => {
        const { plan, progress, history } = get()
        const d = plan?.days[day]
        if (!plan || !d) return
        const date = toISODate(new Date())
        const done = progress?.planId === plan.id && progress.day === day ? progress.done : {}
        const log: SessionLog = {
          id: crypto.randomUUID(),
          planId: plan.id,
          day,
          title: d.title,
          date,
          setsDone: d.items.reduce((n, it, i) => n + Math.min(done[i] ?? 0, it.sets), 0),
          totalSets: d.items.reduce((n, it) => n + it.sets, 0),
        }
        // Terminar dos veces el mismo día y fecha reemplaza el registro
        const rest = history.filter(
          (h) => !(h.planId === plan.id && h.day === day && h.date === date),
        )
        set({ history: [log, ...rest], progress: undefined })
      },
      restartCycle: () => {
        const { plan } = get()
        if (plan) set({ plan: { ...plan, startedOn: toISODate(new Date()) }, progress: undefined })
      },
      createPlan: (profile) => set({ profile, plan: build(profile), progress: undefined }),
      regenerate: () => {
        const { plan } = get()
        if (!plan) return
        const { id, createdAt, startedOn } = plan
        set({ plan: { ...build(plan.profile), id, createdAt, startedOn }, progress: undefined })
      },
      toggleSet: (day, item, setIdx) => {
        const { plan, progress } = get()
        if (!plan) return
        const same = progress?.planId === plan.id && progress.day === day
        const done = same ? { ...progress.done } : {}
        const count = done[item] ?? 0
        done[item] = setIdx < count ? setIdx : setIdx + 1
        set({ progress: { planId: plan.id, day, done, swaps: same ? progress.swaps : undefined } })
      },
      swapExercise: (day, item, exerciseId, permanent) => {
        const { plan, progress } = get()
        if (!plan?.days[day]?.items[item]) return
        const same = progress?.planId === plan.id && progress.day === day
        const swaps = { ...(same ? progress.swaps : undefined) }
        delete swaps[item]
        if (!permanent) swaps[item] = exerciseId
        const days = permanent
          ? plan.days.map((d, i) =>
              i !== day
                ? d
                : {
                    ...d,
                    items: d.items.map((it, j) => (j === item ? { ...it, exerciseId } : it)),
                  },
            )
          : plan.days
        set({
          plan: { ...plan, days },
          progress: { planId: plan.id, day, done: same ? progress.done : {}, swaps },
        })
      },
    }),
    {
      name: 'workout-planner',
      version: 1,
      partialize: ({ profile, plan, progress, history }) => ({ profile, plan, progress, history }),
      merge: (persisted, current) => ({ ...current, ...readPersisted(persisted) }),
    },
  ),
)
