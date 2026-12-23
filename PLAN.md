# Workout Planner — Plan

Generador de rutinas de gimnasio, mobile first, sin backend en el MVP, desplegado en Cloudflare.

## 1. Alcance del MVP

1. **Perfil**: género, altura, peso, nivel (principiante / intermedio / avanzado), objetivo, días por semana (2–6).
2. **Generar semana**: un plan de N días (split según días) con ejercicios, series, reps y descanso.
3. **Rutina del día**: vista del día con cada ejercicio, su animación y un check de completado.
4. **Reemplazar ejercicio** ("máquina ocupada"): botón por ejercicio que ofrece alternativas equivalentes.
5. **Guardar semana y repetirla en el mes**: la semana queda guardada en el dispositivo y se repite 4 semanas; cada sesión se marca como hecha por fecha.
6. **Animación del ejercicio** con máquina / mancuernas.
7. **Modo entrenamiento**: marcar cada serie hecha, temporizador de descanso automático (con vibración al terminar) y calentamiento sugerido.

Fuera del MVP (para después): cuentas y sincronización entre dispositivos, historial de cargas (kg), progresión automática, cardio detallado, i18n.

> Sugerencia: agregar **nivel** al perfil. Pesa más que altura/peso para elegir ejercicios y volumen.

## 2. Stack

| Pieza | Elección | Por qué |
|---|---|---|
| Build | **Vite** + **React 19** + **TypeScript (strict)** | Rápido, SPA estática ideal para Cloudflare |
| Routing | **TanStack Router** (file-based, plugin de Vite) | Rutas y params tipados, search params validados |
| Estado del servidor | ~~TanStack Query~~ **no por ahora** | No hay servidor: el catálogo es un JSON local y los planes viven en el dispositivo. Se suma el día que haya API |
| Estado persistido | **Zustand + `persist`** (localStorage) | Planes guardados y progreso, ~1 KB, sin boilerplate |
| UI | **shadcn/ui** + **Tailwind CSS v4** | Componentes accesibles (Radix) que quedan en tu repo y se editan |
| Formularios | **react-hook-form + zod** | Es lo que usa el `Form` de shadcn; zod valida el perfil |
| Animación | **Motion** (`motion/react`) | Transiciones de UI y animación de las ilustraciones SVG |
| Iconos | **lucide-react** | Viene con shadcn |
| Tests | **Vitest** (+ Testing Library) | El generador y las sustituciones son lógica pura: se testean sin UI |
| Calidad | ESLint + Prettier (o Biome, uno solo) | |
| Offline | **vite-plugin-pwa** | En el gym la señal suele ser mala; la app tiene que abrir sin red |
| Deploy | **Cloudflare** (Pages, o Workers con static assets) | Ver sección 8 |

## 3. Arquitectura

Organizada por **features**. La lógica de dominio (generar rutinas, buscar alternativas) son **funciones puras en TS sin React**, así se testean y se pueden mover a un backend sin reescribirlas.

La estructura de carpetas vigente está en el [README](./README.md#cómo-está-organizado).

Reglas:
- `routes/` no tiene lógica: lee params y renderiza componentes de `features/`.
- Una feature no importa internos de otra; solo lo que exporta su `index.ts`. Excepción: el código de dominio (`domain/`, esquemas, stores) puede importar el `domain/` o `data/` de otra feature, para seguir siendo TS puro sin arrastrar React.
- `domain/` no importa React ni stores.
- Tipos derivados de zod (`z.infer`) para no duplicarlos.

## 4. Modelo de datos

```ts
type Sex = 'male' | 'female'
type Goal = 'hypertrophy' | 'strength' | 'fat_loss' | 'endurance'
type Level = 'beginner' | 'intermediate' | 'advanced'
type Equipment = 'machine' | 'cable' | 'dumbbell' | 'barbell' | 'kettlebell' | 'bodyweight' | 'band'
type Pattern =
  | 'squat' | 'hinge' | 'lunge'
  | 'horizontal_push' | 'vertical_push'
  | 'horizontal_pull' | 'vertical_pull'
  | 'elbow_flexion' | 'elbow_extension' | 'shoulder_abduction'
  | 'knee_extension' | 'knee_flexion' | 'hip_abduction' | 'calf' | 'core'

interface Profile {
  sex: Sex; heightCm: number; weightKg: number
  level: Level; goal: Goal; daysPerWeek: 2 | 3 | 4 | 5 | 6
}

interface Exercise {
  id: string; name: string
  pattern: Pattern
  primaryMuscles: Muscle[]; secondaryMuscles: Muscle[]
  equipment: Equipment
  minLevel: Level
  media: { start: string; end: string } // o svgId en la fase de ilustraciones propias
}

interface PlannedExercise { exerciseId: string; sets: number; reps: string; restSec: number }
interface DayPlan { index: number; focus: string; items: PlannedExercise[] }
interface WeekPlan { id: string; createdAt: string; profile: Profile; days: DayPlan[] }
interface SessionLog { planId: string; dayIndex: number; date: string /* YYYY-MM-DD */ }
```

## 5. Lógica del generador

1. **Split según días** (`splits.ts`): cada día es una lista de *slots* = patrones de movimiento.
   - 2 días: Full body A / B
   - 3 días: Full body A / B / C
   - 4 días: Torso / Pierna ×2
   - 5 días: Empuje / Tirón / Pierna / Torso / Pierna
   - 6 días: Empuje / Tirón / Pierna ×2
   - Con zona "Piernas y glúteos", 5 y 6 días pasan a tener 3 días de pierna (`LOWER_SPLITS`).
2. **Objetivo × nivel → series, reps y descanso** (tabla `SCHEMES` en `goalParams.ts`). Compuestos / aislados:

   | Objetivo | Principiante | Intermedio | Avanzado |
   |---|---|---|---|
   | Fuerza | 3×5–8 / 2×10–12 | 5×3–5 / 3×8–10 | 5×2–4 / 3×6–8 |
   | Hipertrofia | 3×10–12 / 2×12–15 | 4×8–12 / 3×10–15 | 5×6–10 / 4×10–12 |
   | Pérdida de grasa (+ cardio) | 3×12–15 / 2×12–15 | 3×12–15 / 3×15–20 | 4×10–15 / 4×15–20 |
   | Resistencia (+ cardio) | 2×12–15 / 2×15–20 | 3×15–20 / 2×20–25 | 4×15–20 / 3×20–25 |

3. **Nivel**, además: filtra por `minLevel`; tope de 6 / 7 / 8 ejercicios por día (7 en fuerza avanzada, para no pasar de 100 min); principiante prefiere máquina y polea, avanzado peso libre en los compuestos.
   **Zona a priorizar**: suma ejercicios de esa zona (dos en avanzado), +1 serie en los suyos y −1 en los del resto (con piso de mantenimiento), y en días de cuerpo completo va primero.
   **Sexo**: mujeres, ~20% menos de descanso (se recuperan antes entre series) y complementarios de cadera; hombres, de brazos y pecho. También sugiere la zona en el asistente. Pesa menos que nivel y objetivo a propósito: la respuesta al entrenamiento es muy parecida.
4. **Altura/peso → IMC**: con IMC alto se priorizan ejercicios de bajo impacto (sin saltos) y máquinas; se muestra como dato, no como juicio.
5. **Elección por slot**: filtra el catálogo por patrón + nivel, elige con un *seed* para que "regenerar" dé variedad y no repita ejercicio en la semana.

## 6. Reemplazo de ejercicio ("máquina ocupada")

Sale de los datos, sin tablas manuales de equivalencias:

```
alternativas = catálogo
  .filter(mismo pattern)
  .filter(comparte al menos un primaryMuscle)
  .filter(nivel <= nivel del usuario, id distinto)
  .sort(más músculos primarios en común primero, después distinto equipment primero)
```

Ej: *Prensa de piernas* (machine, squat) → *Sentadilla goblet* (dumbbell), *Hack squat* (machine), *Sentadilla búlgara* (lunge, no entra por patrón). El usuario elige en un Drawer (bottom sheet) y el cambio se guarda en el plan.

## 7. Paleta de colores

Oscura por defecto (gimnasio, pantallas OLED, ahorra batería), neutra en género (sin rosa/celeste), con un acento "volt" energético. Modo claro incluido.

| Token | Oscuro | Claro | Uso |
|---|---|---|---|
| `background` | `#0B0F14` | `#F7F8FA` | Fondo |
| `card` | `#151B23` | `#FFFFFF` | Tarjetas de ejercicio |
| `border` | `#253041` | `#E2E8F0` | Bordes / separadores |
| `foreground` | `#E6EDF3` | `#0F172A` | Texto |
| `muted-foreground` | `#8B98A9` | `#64748B` | Texto secundario |
| `primary` | `#B8F33A` (volt) | `#65A30D` | CTA, progreso, día activo |
| `primary-foreground` | `#0B0F14` | `#FFFFFF` | Texto sobre primary |
| `accent` | `#1C2430` | `#EEF1F5` | Fondo de hover/foco (token de shadcn) |
| `highlight` | `#FF6B4A` (coral) | `#EA580C` | Intensidad, "reemplazar", destacados |
| `success` | `#22C55E` | `#16A34A` | Sesión completada |
| `warning` | `#F59E0B` | `#D97706` | Avisos |
| `destructive` | `#EF4444` | `#DC2626` | Borrar plan |

Tipografía: **Inter** (o Geist) para UI, números tabulares (`tabular-nums`) en series/reps/timer.

Mobile first: diseño base para 360–430 px, barra inferior con 4 tabs (Inicio / Semana / Ejercicios / Perfil) que desde 768 px pasa a riel lateral con contenido en dos columnas, targets táctiles ≥ 44 px, acciones principales al alcance del pulgar, `safe-area-inset` para iPhone.

## 8. Animaciones e ilustraciones

Decisión: **ilustraciones propias en SVG**, sin fotos ni dataset externo (sin licencias ni descargas, funcionan offline y siguen la paleta de la app).

- `domain/skeleton.ts`: esqueleto en 3D armado con cinemática directa e inversa. Manos y pies apoyados quedan fijos mientras el resto se mueve.
- `domain/body.ts`: le da volumen al esqueleto y dice qué partes se encienden según los músculos del ejercicio.
- `domain/scene.ts`: cámara, orden de pintado (qué tapa a qué) y encuadre. Todo termina en `<path>`: sin WebGL ni librerías.
- `data/equipment.ts`: piezas de gimnasio (bancos, torres de polea, pesas). Lo naranja es donde se agarra o se apoya la persona.
- `data/motions.ts`: por ejercicio, la pose de inicio, la final, la máquina y el ángulo de cámara desde el que mejor se entiende. Tests: todo ejercicio tiene animación, nada atraviesa el piso y lo que está apoyado llega a su punto.
- `components/animation/`: `ExerciseAnimation` (tiempo, pausa, giro y recorrido) y `Scene` (dibujo). Anima solo lo que está en pantalla; con `prefers-reduced-motion` muestra las dos poses quietas.
- Los ejercicios de máquina y polea llevan además `setup` en el catálogo: tres pasos para prepararla antes de empezar.

## 9. Deploy en Cloudflare

- Build: `npm run build` → carpeta `dist/`.
- **Cloudflare Pages**: conectar el repo, build command `npm run build`, output `dist`. Sin `404.html`, Pages sirve `index.html` en rutas desconocidas (SPA).
- Cloudflare hoy recomienda **Workers con static assets** para proyectos nuevos; funciona igual con `wrangler` y `not_found_handling: "single-page-application"`. Cualquiera de los dos sirve para esta app.
- Previews por PR automáticos.
- Futuro backend (cuentas, sync): Workers + D1 en el mismo Cloudflare; ahí entra TanStack Query.

## 10. Fases

| Fase | Entrega | Hecho cuando |
|---|---|---|
| 0. Setup | Vite + TS strict + Tailwind + shadcn + Router + Vitest + ESLint + deploy de un "hola" en Cloudflare | URL pública funcionando en el celular |
| 1. Catálogo | `catalog.ts` con ~65 ejercicios (máquina, mancuerna, barra, peso corporal) y tipos | Cubre todos los patrones con ≥ 3 opciones cada uno |
| 2. Perfil + generador | Wizard de perfil, `generateWeek`, vistas Semana y Día | Tests del generador para 2–6 días y los 4 objetivos |
| 3. Reemplazo | `findAlternatives` + Drawer de cambio | Tests: siempre hay ≥ 1 alternativa por ejercicio |
| 4. Guardar y repetir | Store persistido, marcar sesión hecha, vista del mes | Recargar la página no pierde nada |
| 5. Animaciones | `ExerciseAnimation`: figura SVG animada entre dos poses | Todos los ejercicios del catálogo tienen animación (test) |
| 6. PWA y pulido | Offline, instalable (`vite-plugin-pwa`, aviso de versión nueva), tema oscuro/claro/sistema, contraste AA en ambos temas | Abre sin red; Lighthouse PWA 100 (v11) y a11y 100 |

## 11. Decisiones pendientes

- ¿Biome o ESLint + Prettier?
- ¿Nombre de la app?
