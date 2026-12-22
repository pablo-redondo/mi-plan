# Mi Plan

App personal de nutrición, gimnasio y diario de entrenos — adaptada a turnos
de trabajo rotativos (tarde / mañana / noche / libre).

[![ci](https://github.com/pablo-redondo/mi-plan/actions/workflows/ci.yml/badge.svg)](https://github.com/pablo-redondo/mi-plan/actions/workflows/ci.yml)

**Demo:** [mi-plan.pablo-redondo.dev](https://mi-plan.pablo-redondo.dev)

<p align="center">
  <img src="docs/screenshots/nutricion.png" width="220" alt="Sección Nutrición: macros del día y comidas según el turno" />
  <img src="docs/screenshots/gym.png" width="220" alt="Sección Gym: rutina Push/Pull/Legs y progresión por fases" />
  <img src="docs/screenshots/compra-lista.png" width="220" alt="Lista de la compra convertida a envases reales" />
  <img src="docs/screenshots/info.png" width="220" alt="Suplementos y reglas del plan" />
</p>

## El problema

Un plan de nutrición y gimnasio genérico asume horarios fijos: desayuno,
comida, cena, entreno a la misma hora todos los días. Eso no funciona con
turnos rotativos — un día se entrena a las 10:00 tras desayunar, otro a las
18:00 justo antes de fichar, otro no hay turno en absoluto. Las apps de
nutrición/fitness del mercado no modelan bien ese eje (el turno de la
semana), así que esto nació como un prototipo HTML de una sola página y
evolucionó a esta reescritura en React + TypeScript cuando el HTML se volvió
difícil de mantener.

Es una app personal, en uso real, no un ejercicio de portfolio construido
desde cero — lo cual trae sus propios problemas de diseño: los datos y las
reglas de negocio son reales y específicas, no genéricas.

## Qué hace

- **Nutrición**: eliges el turno de la semana y la app filtra qué comidas
  aplican y a qué hora, con macros objetivo y opciones de menú intercambiables
  por comida.
- **Gym**: rutina Push/Pull/Legs con progresión por fases, más un **diario de
  entrenos** que registra series/reps/peso por sesión y calcula deltas de
  carga respecto a la sesión anterior del mismo día.
- **Compra**: agrega los ingredientes de las comidas elegidas para toda la
  semana en una lista de la compra — convertida a **envases reales que se
  compran en el súper** (ver más abajo), no a gramos sueltos.
- **Suplementos y reglas**: pauta de suplementación y reglas del plan.
- Instalable como **PWA** en el móvil, funciona offline, y el diario tiene
  **backup manual** (exportar/importar JSON) porque toda la persistencia es
  `localStorage` — no hay backend.

## Decisiones técnicas que vale la pena explicar

**De gramos a "6 tarrinas ≈1400g".** La primera versión de la lista de la
compra sumaba ingredientes y mostraba el peso total en gramos — técnicamente
correcto, inútil en la práctica ("Queso cottage 2400g" no te dice cuántos
botes comprar). `src/lib/shoppingList.ts` mapea cada ingrediente a su formato
de venta real (tarrina de 250g, cartón de 1L, docena de huevos...) y redondea
hacia arriba al envase más cercano, mostrando el peso exacto como referencia
secundaria. Es el tipo de detalle que solo aparece usando la app de verdad
para hacer la compra, no diseñándola en abstracto.

**Los datos del plan son JSON estático, no texto hardcodeado en JSX.** Todo
el contenido editorial (comidas, macros, rutina, reglas) vive en
`src/data/plan.json`, tipado por `src/types/plan.ts`. Los componentes de
`src/sections/` solo mapean sobre esos datos. Esto separa "cambiar qué come
Pablo esta semana" (editar JSON) de "cambiar cómo se ve la app" (editar
componentes) — importante porque el plan cambia con más frecuencia que el
código.

**Sin backend, con red de seguridad para los datos que sí importan.** El
diario de entrenos vive en `localStorage`. Es la única fuente de verdad de
meses de progresión de cargas, así que en vez de añadir un backend solo para
eso, se implementó exportación/importación a JSON con validación de forma
(`parseSessionsExport`) — un archivo malformado falla con un aviso en vez de
corromper el historial.

**Tailwind v4 CSS-first, sin `tailwind.config.js`.** Theming vía `@theme` en
`src/index.css`. Paleta de color deliberadamente restringida: el lime de
acento es el único color usado para estado interactivo; todo lo demás
(turnos, tipos de comida, PUSH/PULL/LEGS) se diferencia por tipografía e
iconos, no por un color de fondo distinto por categoría — corrección
consciente tras una primera pasada que aplicaba el "arcoíris" de categorías
del HTML original y quedaba recargada.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite`, CSS-first, sin config de PostCSS)
- `localStorage` para el diario de sesiones, con export/import a JSON
- PWA instalable (manifest + service worker vía `vite-plugin-pwa`)
- Vitest + Testing Library para la lógica de `src/lib` y `src/hooks`
- CI en GitHub Actions (lint + test + build en cada push/PR)
- Desplegado en Cloudflare Workers como archivos estáticos

## Desarrollo

```bash
pnpm install
pnpm dev       # servidor de desarrollo
pnpm build     # type-check + build de producción
pnpm lint      # eslint
pnpm test      # vitest
pnpm preview   # sirve el build de producción
```

Más detalle de arquitectura (persistencia, modelo de datos, decisiones de
theming) en [`CLAUDE.md`](./CLAUDE.md).

## Qué aprendí construyéndola

- Diseñar para un caso de uso real y personal expone problemas que un caso de
  uso genérico no muestra — la conversión a envases reales de la lista de la
  compra solo se me ocurrió después de intentar usarla en el súper de verdad.
- Mantener el contenido editorial fuera del código (JSON tipado) hace que
  iterar sobre el plan en sí sea mucho más barato que si estuviera mezclado
  con JSX.
- `localStorage` como única persistencia es viable para una app personal de
  un solo usuario, siempre que se trate el riesgo de pérdida de datos en
  serio (backup exportable) en vez de ignorarlo por ser "solo para mí".

## Datos del plan

El contenido de nutrición/gym (`src/data/plan.json`) se generó una vez con
`scripts/extract-data.cjs`, que parsea el HTML original (`rutina/plan_pablo_v9.html`,
fuera de este repo) con `cheerio`. Si el plan cambia, edita `plan.json`
directamente — el script de extracción no se vuelve a ejecutar en cada build.
