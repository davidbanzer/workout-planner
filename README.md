# Workout Planner

Tu rutina de gimnasio semanal, armada para ti en seis preguntas. Si la máquina está ocupada, te muestra otra que trabaja lo mismo.

**[Abrir la app → workout-planner420.pages.dev](https://workout-planner420.pages.dev)**

<p>
  <img src="docs/screenshots/inicio.png" alt="Inicio: hoy toca Empuje, con los músculos que trabaja" width="200" />
  <img src="docs/screenshots/semana.png" alt="Tu semana: grilla del mes y los cinco días del plan" width="200" />
  <img src="docs/screenshots/dia.png" alt="Día de pierna: ejercicios con animación, series y descanso" width="200" />
  <img src="docs/screenshots/ejercicio.png" alt="Ficha de la prensa de piernas: animación en 3D que se puede girar y guía para preparar la máquina" width="200" />
</p>

## Qué hace

- **Arma tu semana** a partir de sexo, altura, peso, experiencia, objetivo, días por semana (2 a 6) y la zona que quieres priorizar. El objetivo y el nivel definen series, repeticiones y descanso; la zona elegida recibe más ejercicios y más series; el sexo ajusta descansos y complementarios. Incluye calentamiento y cardio.
- **La repite durante el mes:** un ciclo de 4 semanas con una grilla que marca los días hechos y te dice cuál te toca hoy.
- **Te acompaña en el gimnasio:** marcas cada serie, corre el temporizador de descanso y al terminar queda en tu historial.
- **Máquina ocupada:** con un toque ves alternativas que trabajan los mismos músculos con el mismo patrón de movimiento. Puedes cambiarla solo por hoy o dejarla en tu rutina.
- **Catálogo de 68 ejercicios** con buscador y filtros. Cada uno tiene una animación propia en 3D (SVG, sin librerías) que puedes girar: en verde lo que trabaja, en naranja dónde agarras o te apoyas. Los de máquina y polea explican cómo prepararla, y todos muestran un mapa de los músculos principales y secundarios.
- **Funciona sin conexión** y se puede instalar como app (PWA). Te avisa cuando hay una versión nueva, sin recargar a mitad de un entrenamiento.
- **Tema oscuro, claro o el del sistema**, con contraste AA en los dos.
- **Sin cuentas:** tus datos quedan solo en tu dispositivo.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · shadcn/ui · TanStack Router · Zustand · Zod · Vitest · vite-plugin-pwa · Cloudflare Pages

## Correrlo en local

Necesitas Node 26 (está fijado en `.nvmrc`).

```bash
nvm use
npm install
npm run dev
```

| Comando                           | Qué hace                                           |
| --------------------------------- | -------------------------------------------------- |
| `npm run dev`                     | Servidor de desarrollo                             |
| `npm run build`                   | Chequeo de tipos y build de producción en `dist/`  |
| `npm run preview`                 | Sirve el build (ahí funciona el modo sin conexión) |
| `npm test` / `npm run test:run`   | Tests con Vitest (en modo watch / una vez)         |
| `npm run lint`                    | oxlint                                             |
| `npm run format` / `format:check` | Prettier                                           |
| `npm run typecheck`               | Chequeo de tipos                                   |
| `npm run generate-pwa-assets`     | Regenera los íconos desde `public/icon.svg`        |

`src/routeTree.gen.ts` lo genera el plugin de TanStack Router al correr `dev` o `build`, y se commitea.

## Cómo está organizado

El código se agrupa por funcionalidad. La lógica de cada una vive en `domain/`: TypeScript puro, sin React, y es lo que cubren los tests.

```
src/
├── app/                 # router, navegación principal y aviso de versión nueva
├── routes/              # rutas (file-based): leen la URL y arman la página
├── features/
│   ├── profile/         # las seis preguntas y su validación
│   ├── routine/         # generador de la semana, ciclo del mes, store e historial
│   └── exercises/       # catálogo, alternativas, mapa muscular y animaciones
├── components/          # selector de tema; ui/ es shadcn/ui
├── lib/                 # tema, movimiento reducido y utilidades
└── styles/globals.css   # colores de los dos temas, medidas del layout y transiciones
```

Las tres features tienen la misma forma. Para encontrar algo:

| Carpeta       | Qué va                                                              |
| ------------- | ------------------------------------------------------------------- |
| `screens/`    | Pantallas completas, lo que muestra una ruta                        |
| `components/` | Piezas que usan esas pantallas                                      |
| `domain/`     | Reglas y cálculos en TypeScript puro, con su test al lado           |
| `data/`       | Datos fijos: catálogo y posturas de cada ejercicio                  |
| `index.ts`    | Lo que la feature expone a las demás; solo exporta, no tiene lógica |

Cada feature expone su API pública en `index.ts`. Las decisiones de diseño, el modelo de datos y el plan por fases están en [PLAN.md](./PLAN.md).

## Deploy en Cloudflare Pages

- Build command: `npm run build`
- Build output directory: `dist`
- Variable de entorno: `NODE_VERSION=26.15.1`

No hace falta `_redirects`: como no hay `404.html`, Pages sirve `index.html` en cualquier ruta.

## Licencia

[MIT](./LICENSE)
