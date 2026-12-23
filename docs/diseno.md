# Diseño de Mi Plan

Cómo está pensada la interfaz y qué hay que respetar al tocarla.

| Antes | Ahora |
|---|---|
| <img src="screenshots/nutricion-antes.webp" width="260" alt="Versión anterior de Nutrición: rejilla de macros y lista de comidas" /> | <img src="screenshots/nutricion.png" width="260" alt="Versión actual de Nutrición: reloj de 24 h sobre un panel lima" /> |

En la versión anterior todo pesaba lo mismo: tarjetas iguales con borde,
emojis como iconos y letra monoespaciada. El turno, que es lo que decide el
plan de cada semana, era una pestaña más. El rediseño lo pone en el centro.

## El reloj

`DayDial.tsx` dibuja el día completo en una esfera de 24 h, con las 12 arriba.

- **Anillo exterior:** las comidas, numeradas. Hueca es pasada, rellena es
  pendiente y la grande es la próxima. Tocar una abre su receta.
- **Banda interior:** las horas de trabajo y la hora del gym.
- **Aguja:** la hora actual. Se actualiza cada 30 segundos y al volver a la app.
- **Centro:** la próxima comida y cuánto falta.

El día empieza en la primera comida y no a medianoche. En turno de noche la
primera es a las 15:30, así que a las 23:00 el tupper de las 00:30 cuenta como
próximo y no como pasado. La lógica está en `src/lib/clock.ts`, con tests.

La hora de cada comida se lee de su texto (`"~08:00 · Al despertar"`). Las de
trabajo y gym están en `shifts.*.clock`, en `plan.json`: si cambia un horario,
hay que cambiar ese campo y los textos que lo mencionan.

## Color

| Token | Valor | Uso |
|---|---|---|
| `accent` | `#e8ff47` | Único color de marca: paneles, estado activo y botón principal |
| `bg`, `surface`, `surface2`, `surface3` | `#0d0f0b` → `#2e3327` | Fondo y niveles de tarjeta |
| `text`, `sub`, `sub2` | `#f4f6ec` → `#7e8672` | Texto, de más a menos importante |
| `green`, `red` | | Solo con significado: sube o baja, sí o no, borrar, copiado |
| `paper`, `ink` | `#f3f2e7`, `#12150c` | Ticket de la compra |

Una categoría nueva no lleva color propio. Se distingue por icono, tipografía,
posición o claridad, como proteína, carbos y grasas en la barra de macros.

### Paneles y noche

El bloque grande que abre cada sección es un `Panel`, y dentro todo se pinta con
dos tintas: `panel` (fondo) y `onpanel` (dibujo y texto). De 22:00 a 07:00 se
invierten: de negro sobre lima a lima sobre oscuro. Por eso ni las ilustraciones
llevan colores fijos.

## Tipografía

Una sola familia, Archivo variable, y el contraste sale de su eje de anchura:

- `display`: ensanchada y muy negra, para títulos.
- `num`: estrecha y con cifras tabulares, para kilos, repeticiones, macros y horas.
- Sin clase: el texto normal.

Está dentro del proyecto y la guarda el service worker, así que la app se ve
igual sin conexión.

## Layouts

**Cada sección cabe entera en la pantalla.** No hay página que recorrer: los
bloques se reparten el alto disponible y lo que no cabe (una receta, los
ejercicios de un día) se abre en su propio espacio, normalmente una hoja (`Sheet.tsx`).
En ordenador casi todo está ya a la vista y la receta ocupa un panel fijo.

Son variantes propias, en `src/index.css`. Miran también el alto, porque de él
depende lo que cabe:

| Variante | Cuándo | Qué cambia |
|---|---|---|
| (base) | Móvil | Una columna y barra inferior |
| `short:` | Móvil de menos de 740 px de alto | Sin cabecera y más compacto |
| `tab:` | Tablet en vertical | Más columnas, detalles en hoja |
| `land:` | Móvil apaisado | Dos columnas y menú lateral |
| `desk:` | Desde 1000 × 560 px | Todo a la vista: receta al lado, los tres días de gym y los cinco suplementos a la vez |
| `roomy:` | Desde 1280 × 800 px | Texto más grande y gráfica en el diario |
| `low:` | Portátil de 740 px de alto o menos | El nombre de cada suplemento va al lado del bote |

El menú va siempre abajo, menos en el móvil apaisado, donde falta alto. En
ordenador comparte barra con el logo y el perfil: así no hay cabecera ni
columna lateral que quiten sitio. En monitores grandes `big-screen-zoom` agranda
todo a la vez, para que el espacio extra no quede vacío.

`useMediaQuery.ts` repite las condiciones de `tab:` y `desk:` para decidir entre
panel y hoja, y si caben tres columnas; si cambia una, cambia la otra.

Solo se desplazan las hojas y los paneles con contenido largo. En pantallas
de unos 320 px la sección también puede hacer scroll: es preferible a encoger
la letra.

Dentro de las tarjetas se usan container queries, porque su ancho depende del
layout y no de la pantalla. Tamaños que conviene mirar tras un cambio: 320×568,
393×660 (Safari con sus barras), 393×852, 768×1024, 852×393, 1024×768, 1366×650
y 1440×900.

## Iconos, ilustraciones y movimiento

- `Icon.tsx` es el único juego de iconos. `plan.json` conserva los emojis del
  original y `PlanIcon.tsx` los traduce; uno sin traducir se ve como emoji.
- Las ilustraciones (barra, botes, bolsa) son SVG en `src/components/art/`.
- Las animaciones van dentro de `prefers-reduced-motion: no-preference`.

### De una pantalla a otra

El menú y las pestañas son enlaces (`#/gym/diario`). `useRoute.ts` escucha el
cambio y lo hace dentro de una view transition con tres piezas con nombre:

- `hero`: el `Panel`. Se estira de la forma de una sección a la de la siguiente.
  Por eso **solo puede verse un `Panel` por pantalla**: con dos, el navegador
  cancela la transición.
- `page`: el resto del contenido. Entra por el lado hacia el que vas en el menú.
- `bottom-bar`: el menú. Se queda quieto y solo se mueve su marcador.

Las hojas entran desde abajo en el móvil y aparecen en el sitio desde tablet, y
hacen el camino inverso al cerrarse. `Sheet.tsx` espera a que termine esa salida
antes de desmontarse.

## Diario

Lo importante es si las cargas suben, así que la gráfica (`ProgressChart.tsx`)
ocupa el alto que dejan las series en tablet y escritorio grande. En el resto
queda en una línea pequeña junto al título. Solo llevan etiqueta la primera y la
última sesión; las demás, al pasar por encima. El texto de cada caja es lo que se
levantó la última vez.

Sin sesiones se ofrece *Ver un ejemplo*. Son datos inventados que viven solo en
memoria: no se guardan, no se exportan y desaparecen al apuntar algo real.

## Repaso con Modern Web Guidance

En diciembre de 2026 se revisaron todas las pantallas con
[Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance), del
equipo de Chrome, y con axe (WCAG 2.2 AA, sin fallos). Qué salió y qué se hizo:

| Problema | Cambio |
|---|---|
| Atrás salía de la app y no se podía enlazar una pantalla | Direcciones con `#` y enlaces de verdad |
| Cambios de sección bruscos | View transitions, con salida inmediata si no hay soporte |
| Las hojas entraban animadas y se cerraban de golpe | `@starting-style` y `transition-behavior: allow-discrete` |
| El zoom con los dedos estaba bloqueado | Quitado `user-scalable=no`; `touch-action` evita el doble toque |
| El peso de la última vez, a 3,4:1 de contraste | Pasa a `sub`, 5,8:1 |
| En alto contraste no se veía lo seleccionado | Estilos para `forced-colors` |
| Palabras sueltas en la última línea | `text-wrap: balance` en títulos y `pretty` en textos |
| Diario con casillas enormes y franjas blancas | Filas más bajas, sensación en tono discreto y gráfica |
| Primera visita: diario vacío y compra bloqueada | *Ver un ejemplo* y *Elegir por mí* |
| La compra se perdía al cambiar de sección | Se guarda en `mi_plan_compra` |
| En tablet, barra de pesas cortada y tarjetas a medias | Barra entera y los tres días con series y repeticiones |
| Al compartir el enlace no salía nada | Descripción, Open Graph e imagen `public/og.png` |

Se dejó fuera `sibling-index()` para las entradas escalonadas: ahorra seis líneas
y todavía no está en todos los navegadores.

## Datos del plan por revisar

Al dibujar el plan salieron cosas que no cuadran en `plan.json`. No se han
cambiado porque son decisiones del plan, no de la interfaz:

- **Gym en turno de mañana:** la tabla de Gym dice 15:30, y el aviso del turno y
  las comidas, 16:45. El reloj usa 16:45.
- **Proteína diaria:** 165 g en el objetivo y 168 g en las reglas.
- **Calorías:** el objetivo son 2.780 kcal. Eligiendo siempre la opción más
  calórica, los turnos se quedan en 2.267 (tarde), 2.664 (mañana), 2.252 (noche)
  y 2.633 (libre).
