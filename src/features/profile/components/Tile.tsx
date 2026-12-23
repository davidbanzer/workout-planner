import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Opción grande de una pregunta */
export function Tile({
  selected,
  className,
  children,
  ...props
}: React.ComponentProps<'button'> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        'relative flex w-full gap-4 rounded-2xl border-2 bg-card p-4 text-left transition outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]',
        selected ? 'border-primary bg-primary/10' : 'border-transparent',
        className,
      )}
      {...props}
    >
      {children}
      {selected && (
        <Check
          className="absolute top-2 right-2 size-4 animate-in rounded-full bg-primary p-0.5 text-primary-foreground duration-200 zoom-in-0"
          aria-hidden
        />
      )}
    </button>
  )
}

export function TileText({ title, text }: { title: string; text: string }) {
  return (
    <span className="flex-1">
      <span className="block text-lg font-semibold">{title}</span>
      <span className="mt-0.5 block text-sm text-muted-foreground">{text}</span>
    </span>
  )
}
