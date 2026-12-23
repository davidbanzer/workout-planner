import type { ResolvedMotion, ToolKind } from '../../data/motions'
import { contact, polar, type Skeleton, type Vec } from '../../domain/skeleton'

/** Cables, bandas y palancas van detrás del cuerpo; pesas y apoyos, delante */
export function ToolShape({
  s,
  motion,
  behind,
}: {
  s: Skeleton
  motion: ResolvedMotion
  behind?: boolean
}) {
  const { tool } = motion
  const front = motion.view === 'front'
  const sides = front && !tool.single ? [false, true] : [false]
  const line = new Set<ToolKind>(['cable', 'band', 'lever'])
  if (Boolean(behind) !== line.has(tool.kind)) return null

  // Banda entre las dos piernas (caminata lateral)
  if (tool.kind === 'band' && front && !tool.anchor) {
    const [a, b] = [contact(s, tool.at, false), contact(s, tool.at, true)]
    return <Line a={a} b={b} className="stroke-highlight" w={2.5} />
  }

  return (
    <>
      {sides.map((far) => {
        const p = contact(s, tool.at, far)
        const anchor: Vec | undefined =
          tool.anchor && (far ? [2 * s.hip[0] - tool.anchor[0], tool.anchor[1]] : tool.anchor)
        const key = String(far)
        switch (tool.kind) {
          case 'cable':
            return (
              anchor && (
                <g key={key}>
                  <Line a={anchor} b={p} className="stroke-muted-foreground/70" w={1.3} />
                  <circle
                    cx={anchor[0]}
                    cy={anchor[1]}
                    r={3.5}
                    className="fill-(--surface) stroke-muted-foreground"
                    strokeWidth={1.5}
                  />
                </g>
              )
            )
          case 'band':
            return (
              anchor && <Line key={key} a={anchor} b={p} className="stroke-highlight" w={2.5} />
            )
          case 'lever':
            return (
              anchor && (
                <g key={key}>
                  <Line a={anchor} b={p} className="stroke-border" w={5} />
                  <circle cx={anchor[0]} cy={anchor[1]} r={3} className="fill-border" />
                </g>
              )
            )
          case 'barbell':
            return (
              <g key={key}>
                <circle
                  cx={p[0]}
                  cy={p[1]}
                  r={11}
                  className="fill-(--surface) stroke-muted-foreground"
                  strokeWidth={3}
                />
                <circle cx={p[0]} cy={p[1]} r={2.5} className="fill-muted-foreground" />
              </g>
            )
          case 'dumbbell':
            return front ? (
              <rect
                key={key}
                x={p[0] - 2.5}
                y={p[1] - 7}
                width={5}
                height={14}
                rx={1.5}
                className="fill-muted-foreground stroke-(--surface)"
                strokeWidth={1.5}
              />
            ) : (
              <circle
                key={key}
                cx={p[0]}
                cy={p[1]}
                r={5.5}
                className="fill-muted-foreground stroke-(--surface)"
                strokeWidth={1.5}
              />
            )
          case 'kettlebell':
            return (
              <circle
                key={key}
                cx={p[0]}
                cy={p[1] + 7}
                r={7}
                className="fill-muted-foreground stroke-(--surface)"
                strokeWidth={1.5}
              />
            )
          case 'pad':
            return <circle key={key} cx={p[0]} cy={p[1]} r={6} className="fill-border" />
          case 'plate': {
            const h = polar(15, tool.angle ?? 90)
            return (
              <Line
                key={key}
                a={[p[0] - h[0], p[1] - h[1]]}
                b={[p[0] + h[0], p[1] + h[1]]}
                className="stroke-border"
                w={5}
              />
            )
          }
          default:
            return null
        }
      })}
    </>
  )
}

function Line({ a, b, w, className }: { a: Vec; b: Vec; w: number; className: string }) {
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth={w} className={className} />
}
