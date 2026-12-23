import type { Emphasis, Goal } from './domain/profile.schema'

export const goalLabel: Record<Goal, string> = {
  hypertrophy: 'Ganar músculo',
  strength: 'Ganar fuerza',
  fat_loss: 'Perder grasa',
  endurance: 'Mejorar resistencia',
}

export const emphasisLabel: Record<Emphasis, string> = {
  balanced: 'Equilibrado',
  upper: 'Tren superior',
  lower: 'Piernas y glúteos',
}
