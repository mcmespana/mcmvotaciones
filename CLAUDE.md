# MCM Votaciones — Claude Code Instructions

## Before touching anything: use graphify

Run `/graphify query "..."` before refactoring or debugging — the graph at `graphify-out/` is the fastest way to know what depends on what. Update it after any session where you changed or added files:

```bash
/graphify . --update
```

No need to count files — if you edited something meaningful, update the graph.

## Diseño: lee `design.md` primero

**Antes de tocar cualquier cosa visual, lee `design.md` (raíz del repo).** Es el sistema de
diseño compartido por las cuatro apps MCM (`mcmbank`, `mcmrecursos`, `mcmshop`,
`mcmvotaciones`): color, tipografía, espacio, movimiento, estados de acción, patrón de
deshacer, accesibilidad, microcopia y la lista de anti-defaults. Su §7 describe esta app —las
tres superficies (votante, proyección, administración) y sus reglas propias— y su §8 apunta a
`design-plans/`, con la deuda de diseño en planes ejecutables.

Desde el plan `001` (2026-09-04) hay **un solo sistema de color**: `--avd-*` en OKLCH. Los
nombres semánticos de shadcn son alias suyos; ver la regla 1 de abajo.

## Skills de diseño y animación

De Emil Kowalski (<https://aiforui.dev/skills>), en `.agents/skills/` (`.claude/skills/` son
enlaces). Actualizar: `npx skills@latest update -p --prune`.

**`design.md` manda sobre cualquier skill** (duraciones, curvas, componentes, anti-defaults).

Las curvas que traen las skills (`--ease-out`, `--ease-in-out`, `--ease-drawer`) son las de
`design.md` §3.4 con otro nombre: usa `--ease-brio`, `--ease-vaiven` y `--ease-cajon`, y si el
CSS aún no las tiene, defínelas con esos nombres.

La proyección en sala tiene sus propias reglas (`design.md` §7) y mandan sobre las de las skills.

### Úsalas sin preguntar

Di en una línea cuál vas a usar y por qué.

| Cuando… | Skill |
|---|---|
| vas a crear o cambiar una animación, transición o efecto al pulsar | `emil-design-eng`, **antes** de escribirlo |
| algo se arrastra o se desliza con el dedo, como una hoja que se cierra tirando | `gestures` |
| varias cosas se animan a la vez (lista escalonada, cambio de vista) | `choreograph` |
| vas a dar por terminado un cambio que toca animaciones | `improve-animations review`, solo sobre el diff. Con *Block*, arregla antes de entregar |
| una animación va a tirones, sobra o se rompe al pulsar rápido | `improve-animations` (`performance`, `remove` o `interrupt`) |
| algo salta al cargar o al actualizarse | `fix-layout-shift`, solo en ese punto |
| va bien en el ordenador y mal en el móvil | `mobile-native` |
| el trabajo es con toasts (Sonner) | `ask-sonner` |
| te describo un efecto que no sé nombrar | `animation-vocabulary` |
| pido algo **nuevo y grande**: una pantalla o un flujo sin patrón en esta app, en `design.md` §4 ni en las otras apps MCM | `ui-research`, **antes** de diseñar |

Un `hover` que solo cambia de color no cuenta como animación: no dispara `emil-design-eng` ni la revisión.
Si lo nuevo y grande no es de interfaz, investiga igual (documentación oficial y cómo está ya
resuelto en el repo) y cuéntamelo antes de construir.

### Pregunta antes

Una sola pregunta, diciendo qué harías y cuánto abarca:

- pasadas sobre varias pantallas o toda la app (`improve-animations audit` o `find`, o cualquier
  otra skill aplicada a todo);
- `break-ui` al terminar una pantalla nueva que pinta datos reales (nombres, importes, listas);
- `ui-research` para un módulo nuevo entero hecho con patrones conocidos, o si no está claro que lo
  nuevo sea tan grande;
- cualquiera que vaya a instalar dependencias o a dejar código de prueba en el repo.

Si ya lo he pedido con ese alcance, no vuelvas a preguntar.

### Solo si yo las pido

Su autor las bloquea para que no se disparen solas. Si encajan, sugiérelas en una línea; si te
digo que sí, lee su `SKILL.md` y síguelo.

- `/prototype`: no me decido y quiero ver varias versiones.
- `/pick-ui-library`: antes de meter una dependencia de interfaz.
- `/learn-taste`: al final de una sesión en la que te he corregido. Escribe en `design.md`, en
  minúsculas: no crees otro `DESIGN.md`. Si la regla va en §1–6, se cambia en los cuatro repos.
- `/find-me-a-prompt`: tengo tiempo y quiero ver qué merece la pena mejorar.
- `/ask-emil`: no sé cuál toca.

Los `/dsb-*` (repasos en masa), igual: solo si los pido.

### No uses ninguna

Para textos, bugs de lógica, datos, SQL, API o cambiar un color por su token. No las encadenes
por sistema ni repitas la misma revisión sobre el mismo diff.

## CSS rules (always, no exceptions)

### 1. Use `--avd-*` tokens only
All colors, backgrounds, borders, and shadows must use the design tokens from `src/index.css`. No hardcoded hex or rgba. Use `color-mix(in oklch, var(--avd-x) N%, transparent)` for opacity variants.

Los nombres semánticos de shadcn (`--background`, `--primary`, `--muted-foreground`,
`--outline-variant`…) **son alias de `--avd-*`, no fuentes**: si un color hay que cambiarlo,
se cambia en la rampa, nunca en el alias. Y **ya no son tripletes HSL**: se escriben
`var(--primary)`, no `hsl(var(--primary))`.

Si añades un color nuevo, va en el bloque `@theme` de `src/index.css`. **No** en
`tailwind.config.ts`: Tailwind 4 no lo carga (no hay `@config`), así que lo que pongas ahí no
existirá en el CSS compilado. Corolario: **un cambio de color no está comprobado hasta que se
mira el CSS compilado**, no el código fuente.

Key semantic tokens: `--avd-bg`, `--avd-surface`, `--avd-border`, `--avd-fg`, `--avd-fg-muted`, `--avd-fg-faint`, `--avd-brand`, `--avd-ok`, `--avd-warn`, `--avd-bad`, `--avd-ok-bg/fg`, `--avd-warn-bg/fg`, `--avd-n-{50…1000}`.

### 2. Always ship both light and dark
Every component needs both variants. Default = light. Dark = `.dark .my-class`.

```css
.my-class       { background: var(--avd-bg); color: var(--avd-fg); }
.dark .my-class { background: var(--avd-n-950); color: var(--avd-n-100); }
```

Exceptions (always-dark, no override needed): projection screens, `graphify-out/graph.html`.

### 3. iOS Safari: inputs ≥ 16px on touch
Already covered by the `@media (hover: none) and (pointer: coarse)` rule in `index.css`. Don't add new inputs below 16px on mobile.

## DB migrations

New file every time. Never edit an applied migration. File: `supabase/migrations/YYYYMMDDHHMMSS_description.sql`. Use `CREATE OR REPLACE` / `IF NOT EXISTS` / `IF EXISTS`. Apply via Supabase MCP.

## Project layout

| Path | What it is |
|------|-----------|
| `src/styles/vision-plus.css` | Accessibility font-size scaling (200% mode) |
| `src/index.css` | All `--avd-*` tokens + global styles |
| `src/pages/` | Page-level components |
| `src/components/voting/` | Voter-facing UI |
| `src/components/projection/` | Always-dark projection screens |
| `src/components/admin/` | Admin panel |
| `supabase/migrations/` | DB migrations (append-only) |
| `graphify-out/` | Knowledge graph — query before exploring blind |
