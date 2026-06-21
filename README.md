# Mi Plan

App personal de nutrición, gimnasio (rutina Push/Pull/Legs) y diario de entrenos, según turno de trabajo (tarde/mañana/noche/libre).

Reescritura en React + TypeScript de un prototipo HTML/JS vanilla de una sola página.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4 (vía `@tailwindcss/vite`, sin `tailwind.config.js`)
- `localStorage` para persistir el diario de sesiones (sin backend), con
  exportación/importación a JSON desde la pestaña Gym → Diario
- PWA instalable (manifest + service worker vía `vite-plugin-pwa`)
- Vitest + Testing Library para la lógica de `src/lib` y `src/hooks`
- CI en GitHub Actions (lint + test + build en cada push/PR)

## Desarrollo

```bash
pnpm install
pnpm dev       # servidor de desarrollo
pnpm build     # type-check + build de producción
pnpm lint      # eslint
pnpm test      # vitest
pnpm preview   # sirve el build de producción
```

## Datos del plan

El contenido de nutrición/gym (`src/data/plan.json`) se generó una vez con
`scripts/extract-data.cjs`, que parsea el HTML original (`rutina/plan_pablo_v9.html`,
fuera de este repo) con `cheerio`. Si el plan cambia, edita `plan.json`
directamente — el script de extracción no se vuelve a ejecutar en cada build.
