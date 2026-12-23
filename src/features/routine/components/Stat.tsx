import type { LucideIcon } from 'lucide-react'

/** Dato corto con ícono: ejercicios, minutos */
export function Stat({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 font-medium">
      <Icon className="size-4 text-primary" aria-hidden />
      {children}
    </span>
  )
}
