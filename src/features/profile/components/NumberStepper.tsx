import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

/** Número con botones de más y menos, y también editable a mano */
export function NumberStepper({
  label,
  unit,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  unit: string
  value?: number
  min: number
  max: number
  onChange: (v: number) => void
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v))
  const id = `num-${label}`
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-card p-4">
      <label htmlFor={id} className="flex-1 text-lg font-semibold">
        {label}
      </label>
      <Button
        variant="secondary"
        size="icon"
        className="size-11 rounded-full"
        onClick={() => onChange(clamp((value ?? min) - 1))}
        aria-label={`Restar 1 ${unit}`}
      >
        <Minus />
      </Button>
      <span className="flex items-baseline gap-1">
        <input
          id={id}
          inputMode="numeric"
          value={value ?? ''}
          onChange={(e) => {
            const n = Number(e.target.value.replace(/\D/g, ''))
            onChange(Number.isFinite(n) ? n : min)
          }}
          onBlur={() => value !== undefined && onChange(clamp(value))}
          className="w-16 bg-transparent text-center text-4xl font-display tabular-nums outline-none focus-visible:text-primary"
        />
        <span className="text-sm text-muted-foreground">{unit}</span>
      </span>
      <Button
        variant="secondary"
        size="icon"
        className="size-11 rounded-full"
        onClick={() => onChange(clamp((value ?? min) + 1))}
        aria-label={`Sumar 1 ${unit}`}
      >
        <Plus />
      </Button>
    </div>
  )
}
