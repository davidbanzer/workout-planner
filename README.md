# Workout Planner

Generador de rutinas de gimnasio, mobile first. SPA con React + Vite, pensada para Cloudflare Pages. El plan completo está en [PLAN.md](./PLAN.md).

## Requisitos

- Node 26 (`nvm use` lee `.nvmrc`, versión 26.15.1) y npm.

## Scripts

| Comando                           | Qué hace                                   |
| --------------------------------- | ------------------------------------------ |
| `npm run dev`                     | Servidor de desarrollo                     |
| `npm run build`                   | `tsc -b && vite build` (salida en `dist/`) |
| `npm run preview`                 | Sirve el build local                       |
| `npm test` / `npm run test:run`   | Vitest (watch / una vez)                   |
| `npm run lint`                    | oxlint                                     |
| `npm run format` / `format:check` | Prettier                                   |
| `npm run typecheck`               | Chequeo de tipos                           |

Nota: `src/routeTree.gen.ts` lo genera el plugin de TanStack Router (en `dev`/`vite build`) y se commitea.

## Estructura

```
src/
├── main.tsx            # entrada mínima
├── app/                # router y providers
├── routes/             # rutas de TanStack Router (file-based, finas)
├── features/           # profile, routine, exercises (dominio puro en domain/)
├── components/ui/      # shadcn/ui (generado)
├── lib/                # utilidades (cn)
├── styles/globals.css  # tokens de color y tema (oscuro por defecto)
└── test/setup.ts
```

## Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `dist`
- Variable de entorno: `NODE_VERSION=26.15.1` (o dejar que lea `.nvmrc`)
- No hace falta `_redirects`: sin `404.html`, Pages sirve `index.html` para rutas desconocidas.
