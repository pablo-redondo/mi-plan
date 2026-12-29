# Mi Plan

App personal de nutrición, gimnasio y diario de entrenos — adaptada a turnos
de trabajo rotativos (tarde / mañana / noche / libre).

[![ci](https://github.com/pablo-redondo/mi-plan/actions/workflows/ci.yml/badge.svg)](https://github.com/pablo-redondo/mi-plan/actions/workflows/ci.yml)

**Demo:** [mi-plan.pablo-redondo.dev](https://mi-plan.pablo-redondo.dev). No hay que
registrarse. Para verla con contenido, pulsa *Ver un ejemplo* en
[Gym → Diario](https://mi-plan.pablo-redondo.dev/#/gym/diario) y *Elegir por mí* en
[Compra](https://mi-plan.pablo-redondo.dev/#/compra).

<p align="center">
  <img src="docs/screenshots/transicion.webp" width="300" alt="Recorrido por las cuatro secciones: el panel lima se estira de la forma de una a la de la siguiente" />
</p>

<p align="center">
  <img src="docs/screenshots/nutricion.png" width="220" alt="Sección Nutrición: reloj de 24 h con las comidas, el gym y el trabajo según el turno" />
  <img src="docs/screenshots/gym.png" width="220" alt="Sección Gym: próximo entreno y rutina Push/Pull/Legs" />
  <img src="docs/screenshots/compra-lista.png" width="220" alt="Lista de la compra convertida a envases reales" />
  <img src="docs/screenshots/info.png" width="220" alt="Suplementos y reglas del plan" />
</p>

<p align="center">
  <img src="docs/screenshots/escritorio-noche.png" width="880" alt="Versión de escritorio en modo noche, con el turno nocturno" />
</p>

<p align="center">
  <img src="docs/screenshots/escritorio-diario.png" width="880" alt="Diario en escritorio: series de la sesión, gráfica de progresión del ejercicio e historial" />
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
  por comida. Un reloj de 24 h marca la próxima comida, el gym y el trabajo.
- **Gym**: rutina Push/Pull/Legs con progresión por fases, más un **diario de
  entrenos** que registra series/reps/peso por sesión y calcula deltas de
  carga respecto a la sesión anterior del mismo día. Propone qué día toca según
  la última sesión y dibuja la progresión de cada ejercicio.
- **Compra**: agrega los ingredientes de las comidas elegidas para toda la
  semana en una lista de la compra — convertida a **envases reales que se
  compran en el súper** (ver más abajo), no a gramos sueltos. Los productos se
  van tachando sobre la propia lista, y todo sigue ahí si el móvil cierra la app
  a mitad de compra. Si no apetece decidir, *Elegir por mí* rellena lo que falte.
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

**Un reloj de 24 h en vez de una lista de horas.** El eje real del plan es el
turno, así que la pantalla de inicio lo dibuja: comidas, trabajo y gym sobre
una esfera de 24 h, con la hora actual y cuánto falta para la próxima comida.
El "día" empieza en la primera comida, no a medianoche — en turno de noche, el
tupper de las 00:30 va *después* de la comida principal de las 20:00. Esa lógica
vive en `src/lib/clock.ts`, con tests.

**Un solo color, y se apaga de noche.** El lima es el único color de marca;
turnos, macros o PUSH/PULL/LEGS se distinguen por icono, tipografía o posición,
no por un color cada uno — corrección consciente tras una primera pasada que
aplicaba el "arcoíris" de categorías del HTML original y quedaba recargada. Los
paneles grandes se invierten a fondo oscuro de 22:00 a 07:00: el turno de noche
tiene comidas a las 00:30 y a las 03:30, y un panel lima a esas horas deslumbra.

**Cada sección cabe en la pantalla.** Nada de páginas largas: los bloques se
reparten el alto disponible y el detalle se abre al lado en ordenador o en una
hoja en el móvil. El diseño cambia según el ancho y también el alto. Todo
CSS-first en `src/index.css` (Tailwind v4, sin `tailwind.config.js`).

**Rutas y transiciones con lo que trae el navegador.** Cada pantalla tiene su
dirección (`#/gym/diario`), así que funcionan el botón atrás, los favoritos y
los enlaces compartidos, sin librería de rutas: son enlaces normales y un hook
que escucha `hashchange` (`src/hooks/useRoute.ts`). El cambio va dentro de una
*view transition*: el panel lima se estira de una sección a la siguiente y el
resto se desplaza hacia el lado del menú al que vas. Si el navegador no las
tiene o pides menos movimiento, el cambio es inmediato.

**Un ejemplo que no ensucia los datos.** Sin sesiones, el diario es una pantalla
vacía. *Ver un ejemplo* carga seis semanas inventadas (`src/lib/demo.ts`) que solo
están en memoria y se marcan como ejemplo. Nunca se guardan ni se exportan, y
desaparecen al apuntar una sesión real.

**Accesible por defecto.** Se puede ampliar con los dedos, el texto llega al
contraste AA, se navega con teclado, las animaciones respetan
`prefers-reduced-motion` y lo seleccionado se sigue viendo en modo de alto
contraste. El repaso se hizo con
[Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance), la
guía del equipo de Chrome; el detalle está en
[`docs/diseno.md`](./docs/diseno.md#repaso-con-modern-web-guidance).

## Cómo lo hice

Dirigiendo a una IA, Claude, que por eso figura como coautor en los commits.

- **Lo que decidí yo.** El problema es mío: trabajo a turnos y ningún plan me servía. De ahí
  salen que el día empiece en la primera comida y no a medianoche, que la compra se cuente en
  envases y que no haya backend, pero sí copia de seguridad del diario.
- **Lo que hizo la IA.** Proponer soluciones y escribir la mayor parte del código.
- **Cómo lo comprobé.** Usándola: el fallo de la lista de la compra lo vi en el
  supermercado. Además reviso cada cambio, y si no entiendo por qué está una línea, no se
  sube. En cada push, GitHub Actions pasa lint, build y los tests de la lógica.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite`, CSS-first, sin config de PostCSS)
- Archivo variable autoalojada (`@fontsource-variable/archivo`), también offline
- View Transitions, `<dialog>`, `@starting-style` y container queries, sin librerías de interfaz
- `localStorage` para el diario (con export/import a JSON), el turno y la compra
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

Más detalle en [`docs/diseno.md`](./docs/diseno.md) (sistema de diseño y
layouts) y [`CLAUDE.md`](./CLAUDE.md) (arquitectura, persistencia y modelo de
datos).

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
