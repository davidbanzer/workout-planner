import type { Exercise, Pattern } from '@/features/exercises/domain/types'
import { LEVELS } from '@/features/exercises/domain/types'
import { bmi, type Profile } from '@/features/profile/domain/profile.schema'
import type { DayPlan, GeneratedWeek, PlannedExercise } from './types'
import { cardioFor, schemeFor } from './goalParams'
import { mulberry32 } from './random'
import { COMPOUND, hasLower, hasUpper, splitFor } from './splits'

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

type Zone = 'upper' | 'lower'

/** Tope de ejercicios por sesión; en fuerza los descansos de 3 min ya la hacen larga */
const maxItems = ({ level, goal }: Profile) =>
  level === 'beginner' ? 6 : level === 'advanced' && goal !== 'strength' ? 8 : 7

/** Complementarios por zona, en orden de preferencia */
const ACCESSORIES: Record<Profile['sex'], Record<Zone, Pattern[]>> = {
  female: {
    lower: ['hip_extension', 'hip_abduction', 'knee_flexion', 'knee_extension', 'calf'],
    upper: ['shoulder_abduction', 'elbow_extension', 'elbow_flexion'],
  },
  male: {
    lower: ['hip_extension', 'knee_extension', 'calf', 'knee_flexion'],
    upper: ['elbow_flexion', 'chest_fly', 'elbow_extension', 'shoulder_abduction'],
  },
}

const zoneOf = (p: Pattern): Zone | undefined =>
  hasLower([p]) ? 'lower' : hasUpper([p]) ? 'upper' : undefined

/** Ejercicios del día: la plantilla del split, ajustada por nivel, zona elegida y sexo */
function buildSlots(base: Pattern[], profile: Profile, dayIndex: number): Pattern[] {
  const { level, emphasis, sex } = profile
  let slots = [...base]
  // Estabilidad de cadera antes que gemelos: ayuda a cuidar la rodilla, más expuesta en mujeres
  if (sex === 'female' && !slots.includes('hip_abduction'))
    slots = slots.map((p) => (p === 'calf' ? 'hip_abduction' : p))
  if (level === 'beginner') while (slots.length > 5) slots = dropLastIsolation(slots)

  const mixed = hasLower(slots) && hasUpper(slots)
  const own: Zone = hasLower(slots) ? 'lower' : 'upper'
  const extras: Zone[] = []
  if (emphasis === 'balanced') {
    // Días de cuerpo completo: un complementario más, según el sexo; en avanzado, uno de cada zona
    const [first, second]: Zone[] = sex === 'female' ? ['lower', 'upper'] : ['upper', 'lower']
    if (mixed && level !== 'beginner') extras.push(first!)
    if (level === 'advanced') extras.push(mixed ? second! : own)
  } else if (mixed || own === emphasis) {
    extras.push(emphasis)
    if (level === 'advanced') extras.push(emphasis)
  }
  for (const zone of extras) {
    if (slots.length >= maxItems(profile)) break
    const options = ACCESSORIES[sex][zone]
    // En torso rota según el día, para no repetir siempre el mismo
    const start = zone === 'upper' ? dayIndex % options.length : 0
    const order = [...options.slice(start), ...options.slice(0, start)]
    slots = addIsolation(slots, order.find((p) => !slots.includes(p)) ?? order[0]!)
  }

  // Lo que se entrena primero, con energía, progresa más: la zona elegida va adelante
  if (mixed && emphasis !== 'balanced') {
    const rank = (p: Pattern) =>
      p === 'core' ? 4 : (COMPOUND.includes(p) ? 0 : 2) + (zoneOf(p) === emphasis ? 0 : 1)
    slots = slots.toSorted((a, b) => rank(a) - rank(b))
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
    const guided = (e: Exercise) => e.equipment === 'machine' || e.equipment === 'cable'
    // Menor es mejor: impacto por IMC, luego repetición en la semana, luego equipo según el nivel
    // (principiante, máquina o polea; avanzado, peso libre en los compuestos)
    const cost = (e: Exercise): [number, number, number] => [
      highBmi && e.equipment === 'bodyweight' && pattern !== 'core' ? 1 : 0,
      uses.get(e.id) ?? 0,
      (profile.level === 'beginner' && !guided(e)) ||
      (profile.level === 'advanced' && COMPOUND.includes(pattern) && guided(e))
        ? 1
        : 0,
    ]
    const cmp = (a: Exercise, b: Exercise) => {
      const [ca, cb] = [cost(a), cost(b)]
      return ca[0] - cb[0] || ca[1] - cb[1] || ca[2] - cb[2]
    }
    const best = candidates.toSorted(cmp)
    const ties = best.filter((e) => cmp(e, best[0]!) === 0)
    return ties[Math.floor(rand() * ties.length)]
  }

  const days: DayPlan[] = splitFor(profile.daysPerWeek, profile.emphasis).map((tpl, dayIndex) => {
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
        sex: profile.sex,
        isCompound: COMPOUND.includes(slot),
        isCore: slot === 'core',
        priority: profile.emphasis === 'balanced' ? undefined : zoneOf(slot) === profile.emphasis,
        exerciseName: ex.name,
      })
      items.push({ exerciseId: ex.id, ...scheme })
    }
    const cardio = cardioFor(profile.goal, highBmi)
    return { title: tpl.title, items, ...(cardio && { cardio }) }
  })

  return { seed, profile, days }
}
