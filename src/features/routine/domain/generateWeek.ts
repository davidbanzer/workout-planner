import type { Exercise, Pattern } from '@/features/exercises/domain/types'
import { LEVELS } from '@/features/exercises/domain/types'
import { bmi, type Profile } from '@/features/profile/profile.schema'
import type { DayPlan, GeneratedWeek, PlannedExercise } from './types'
import { cardioFor, schemeFor } from './goalParams'
import { mulberry32 } from './random'
import { COMPOUND, hasLower, hasUpper, SPLITS } from './splits'

const levelIdx = (l: Profile['level']) => LEVELS.indexOf(l)
const dropLastIsolation = (slots: Pattern[]) => {
  const i = slots.findLastIndex((s) => s !== 'core')
  return i < 0 ? slots : slots.toSpliced(i, 1)
}
/** Inserta antes del core para que el core quede siempre al final */
const addIsolation = (slots: Pattern[], p: Pattern) => {
  const i = slots.indexOf('core')
  return i < 0 ? [...slots, p] : slots.toSpliced(i, 0, p)
}

const UPPER_EXTRAS: Pattern[] = ['shoulder_abduction', 'elbow_flexion', 'elbow_extension']

function buildSlots(base: Pattern[], profile: Profile, dayIndex: number): Pattern[] {
  const { level, emphasis } = profile
  const baseMax = level === 'beginner' ? 5 : 7
  const max = level === 'beginner' ? 6 : 7
  let slots = [...base]
  if (level === 'beginner')
    while (slots.length > baseMax && slots.some((s) => s !== 'core'))
      slots = dropLastIsolation(slots)
  if (level === 'advanced' && slots.length < max)
    slots = addIsolation(slots, hasLower(slots) ? 'calf' : 'shoulder_abduction')
  if (slots.length >= max) return slots
  if (emphasis === 'lower' && hasLower(slots)) {
    slots = addIsolation(slots, slots.includes('hip_extension') ? 'hip_abduction' : 'hip_extension')
  } else if (emphasis === 'upper' && hasUpper(slots)) {
    slots = addIsolation(slots, UPPER_EXTRAS[dayIndex % UPPER_EXTRAS.length]!)
  }
  return slots
}

export function generateWeek(
  profile: Profile,
  exercises: readonly Exercise[],
  seed: number,
): GeneratedWeek {
  const rand = mulberry32(seed)
  const highBmi = bmi(profile) >= 30
  const uses = new Map<string, number>()

  const pick = (pattern: Pattern, usedToday: Set<string>): Exercise | undefined => {
    const candidates = exercises.filter(
      (e) =>
        e.pattern === pattern &&
        levelIdx(e.minLevel) <= levelIdx(profile.level) &&
        !usedToday.has(e.id),
    )
    // Menor es mejor: impacto por IMC, luego repetición en la semana, luego preferencia de estabilidad
    const cost = (e: Exercise): [number, number, number] => [
      highBmi && e.equipment === 'bodyweight' && pattern !== 'core' ? 1 : 0,
      uses.get(e.id) ?? 0,
      profile.level === 'beginner' && e.equipment !== 'machine' && e.equipment !== 'cable' ? 1 : 0,
    ]
    const cmp = (a: Exercise, b: Exercise) => {
      const [ca, cb] = [cost(a), cost(b)]
      return ca[0] - cb[0] || ca[1] - cb[1] || ca[2] - cb[2]
    }
    const best = candidates.toSorted(cmp)
    const ties = best.filter((e) => cmp(e, best[0]!) === 0)
    return ties[Math.floor(rand() * ties.length)]
  }

  const days: DayPlan[] = SPLITS[profile.daysPerWeek].map((tpl, dayIndex) => {
    const usedToday = new Set<string>()
    const items: PlannedExercise[] = []
    for (const slot of buildSlots(tpl.slots, profile, dayIndex)) {
      const ex = pick(slot, usedToday)
      if (!ex) continue
      usedToday.add(ex.id)
      uses.set(ex.id, (uses.get(ex.id) ?? 0) + 1)
      const scheme = schemeFor({
        goal: profile.goal,
        level: profile.level,
        isCompound: COMPOUND.includes(slot),
        isCore: slot === 'core',
        exerciseName: ex.name,
      })
      items.push({ exerciseId: ex.id, ...scheme })
    }
    const cardio = cardioFor(profile.goal, highBmi)
    return { title: tpl.title, items, ...(cardio && { cardio }) }
  })

  return { seed, profile, days }
}
