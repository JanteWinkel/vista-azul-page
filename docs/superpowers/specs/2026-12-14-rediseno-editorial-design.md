# Rediseño editorial de Terrazas de Vista Azul — Fase 1

Fecha: 2026-12-14 · Rama: `rediseno-editorial`

## Objetivo

Dar al sitio una estética editorial caribeña, limpia y moderna, **sin dejar de ser el portal de los propietarios**. El sitio sigue sirviendo a los residentes (avisos, finanzas, normativas, horarios, contactos, calendario, informes); no se convierte en una vitrina inmobiliaria.

Esta fase cubre el sistema visual global y la portada. La fase 2 (pulido sección por sección de las otras 6 páginas) tendrá su propio diseño.

### Criterios de éxito

1. La portada nueva y el sistema visual están en la rama `rediseno-editorial`; `main` no cambia hasta su aprobación.
2. Ningún dato visible cambia: textos, montos, teléfonos, fechas y cuentas de cada página son idénticos antes y después. La única excepción es el texto nuevo del hero.
3. `npm run build` y `npm run lint` pasan.
4. Se ve bien en móvil (390 px) y escritorio (1280 px), en modo claro y oscuro.

## Decisiones tomadas

| Tema | Decisión |
|---|---|
| Público | Portal de propietarios (no vitrina para compradores) |
| Paleta | Fusión: base editorial del prompt con acentos del logo (azul petróleo y girasol en lugar de terracota) |
| Fuentes | Fraunces (títulos) + Atkinson Hyperlegible (texto) |
| Datos nuevos | Solo datos reales que ya están en el sitio |
| Enfoque | Por fases: sistema + portada primero |
| Modo oscuro | Se mantiene; el fondo arena pasa a azul noche |

### Fuera de alcance (no hay datos reales)

- Galería de townhouses con metraje, distribución o estilo.
- Tiempos de viaje en minutos a Porlamar, El Valle, playas o centros comerciales.
- Afirmaciones de seguridad 24/7 o de "agua garantizada" (el sitio informa que se está recaudando para perforar el tercer pozo).
- Mapa con pin o silueta dibujada de la isla (no hay coordenadas exactas del conjunto).

Se pueden añadir cuando el propietario aporte los datos.

## Sistema visual

### Colores

Se retocan los valores de los tokens `va-*` existentes en `tailwind.config.ts` y se añaden tres nuevos. Todo lo que ya usa esos tokens hereda el cambio.

| Token | Rol | Claro | Oscuro |
|---|---|---|---|
| `va-arena` (nuevo) | Fondo | `#FAF9F6` | — (usa `va-noche`) |
| `va-arena-2` (nuevo) | Superficie de paneles | `#F2EEE6` | — (usa `va-marea`) |
| `va-tinta` (nuevo) | Texto principal | `#0F2942` | `#FAF9F6` |
| `va-piedra` (nuevo) | Texto secundario | `#64748B` | `#A9B6C4` |
| `va-azul` | Acento principal (botones, enlaces) | `#1B5A80` | `sky-300` |
| `va-girasol` | Realce, solo como relleno con texto tinta | `#F8C21A` | `#F8C21A` |
| `va-sol` | Recordatorios | `#EE6A12` | `#EE6A12` |
| `va-senal` | Sanciones | `#B42318` | `#B42318` |
| `va-linea` | Líneas finas | `#E6E0D4` (antes `#D5E1EA`) | `white/10` |
| `va-bruma` | Paneles existentes | `#F2EEE6` (antes `#F3F7FA`; mismo valor que `va-arena-2`, para que los paneles actuales tomen el tono cálido) | — (usa `va-marea` o `white/5`) |
| `va-noche` | Fondo oscuro | `#0A1C28` | — |
| `va-marea` | Superficie oscura | `#102A3B` | — |

Reglas:
- El girasol nunca se usa como color de texto sobre fondo claro (contraste insuficiente).
- El texto secundario piedra sobre arena da ~4.6:1, válido para texto normal.
- Las variables de shadcn en `app/globals.css` pasan a: `--background` arena, `--foreground` tinta, `--border` línea cálida en claro; navy (`va-noche`) en oscuro.

### Tipografía

- `--font-display` pasa de Bricolage Grotesque a **Fraunces** (`next/font/google`, variable, eje `opsz`). Todos los usos de `font-display` cambian a serif automáticamente.
- `--font-legible` sigue siendo **Atkinson Hyperlegible**.
- En las piezas compartidas, los títulos bajan de `font-extrabold` a `font-semibold` y se retira `[font-stretch:88%]` (Fraunces no tiene eje de anchura).

### Ritmo y movimiento

- Más espacio vertical entre secciones. Ancho máximo `max-w-5xl` en todo el sitio (es un portal de lectura; un ancho mayor alarga demasiado las líneas); el hero va a sangre completa.
- Paneles con `rounded-[28px]`; divisores con líneas finas `va-linea`.
- Componente `Reveal` (en `components/reveal.tsx`): al entrar en pantalla, el bloque sube 12 px y aparece en 500 ms, una sola vez. Usa `IntersectionObserver`, sin dependencias nuevas, y no anima si el sistema tiene `prefers-reduced-motion`.
- Hover: zoom de 1.04 en fotos, elevación de 1 px en botones. Sin animaciones de pulso.

## Navegación

Archivos: `app/components/containers/header.tsx`, `app/provider.tsx`.

- **Portada (`/`):** la barra empieza transparente sobre el hero, con logo y enlaces en blanco. Al bajar más de ~60 px pasa a vidrio: fondo `va-arena/80` con `backdrop-blur` y textos en tinta (en oscuro, `va-noche/80` y textos claros).
- **Demás páginas:** siempre en vidrio.
- **Móvil:** el menú se abre a pantalla completa con los enlaces en Fraunces grande.
- `app/provider.tsx` mantiene `mt-20` en todas las rutas excepto `/`, donde el hero queda bajo la barra.
- Los elementos de menú siguen saliendo de `lib/nav.ts`.

## Portada

Orden de bloques en `app/page.tsx`:

| # | Bloque | Archivo | Información |
|---|---|---|---|
| 1 | Hero | `components/inicio/hero-inicio.tsx` (nuevo) | Texto nuevo (ver abajo) |
| 2 | Avisos vigentes | `app/convovatorias/InfoRecaudacionPozo.tsx`, `app/informes/components/informe_gestion_2025-2026.tsx`, `app/convovatorias/asamblea.tsx` | Solo estilo; ningún dato cambia |
| 3 | El conjunto (bento) | `components/accesos-directos.tsx` | Mismas fotos y textos; el bloque del clima (`secction_clima`) se mantiene |
| 4 | Ubicación | `components/direccion.tsx` | Misma dirección y datos; se añade botón "Cómo llegar" |
| 5 | Accesos al portal | `components/inicio/accesos-portal.tsx` (nuevo) | Enlaces de `lib/nav.ts` |
| 6 | Footer | `components/footer.tsx` | Solo estilo |

Los avisos comentados (`DiaTrabajador`, `AnuncioCenso`, `PagosSinIdentificar`, etc.) siguen comentados.

### 1. Hero

- Pantalla completa (`min-h-[100svh]`) con foto real de `public/fotos-carousel/` (piscina o entrada) y degradado sutil de tinta hacia abajo para legibilidad.
- Texto:
  - Antetítulo: *Isla de Margarita · Villa Juana*
  - Título (Fraunces): **Terrazas de Vista Azul**
  - Bajada: El portal de los propietarios: avisos, finanzas, normas y contactos del conjunto, en un solo lugar.
- Botones: "Avisos vigentes" (ancla a la sección de avisos) y "Portal de propietarios" (enlace a `/finanzas`).

### 2. Avisos vigentes

Los tres avisos actuales, en el orden actual, con el estilo nuevo, dentro de un contenedor `id="avisos"` (destino del botón del hero). El título del aviso del pozo pasa de `<h1>` a `<h2>`, porque el `<h1>` de la página es ahora el del hero; el texto no cambia. Se conservan los patrones de aviso: regla izquierda gruesa (`va-senal` para sanciones, `va-sol` para recordatorios) y paneles sólidos `va-girasol` o `va-abismo` para llamadas de atención.

### 3. El conjunto (bento)

Mismo contenido de `accesos-directos.tsx` (piscina, cancha, caney de eventos, parque infantil) en una cuadrícula bento con más aire. Zoom suave en hover.

### 4. Ubicación

Mismo contenido de `direccion.tsx` (datos administrativos, dirección completa y botón de copiar). Se añade un botón "Cómo llegar" que abre `https://www.google.com/maps/search/?api=1&query=<dirección codificada>`. Si el propietario aporta el enlace exacto de Google Maps, se reemplaza.

### 5. Accesos al portal

Título "Portal de propietarios" (mismo texto que el botón del hero) y debajo las 6 secciones del menú (todas menos Inicio) como entradas editoriales: nombre en Fraunces y una flecha, con divisores finos. Sin descripciones ni números inventados.

## Piezas compartidas

`components/va-ui.tsx`:
- `PageHero`, `SectionHeader`, `PageIntro`: Fraunces semibold, colores tinta/piedra.
- `btnPrimary`, `btnOutline`, `carouselArrow`, `sectionWrap`: paleta nueva.
- `Reveal` va en su propio archivo, `components/reveal.tsx`, con `'use client'`. No se agrega a `va-ui.tsx` porque ese archivo exporta cadenas de clases que importan componentes de servidor, y marcarlo como cliente las rompería.

Estos cambios alcanzan a las 6 secciones sin tocar sus archivos ni sus datos.

## Verificación

1. **Texto antes/después:** antes de empezar, con el servidor de desarrollo, se guarda el texto visible (`document.body.innerText`) de las 7 páginas. Al terminar se compara. Las únicas diferencias permitidas son el texto del hero, el título "Portal de propietarios", los nombres de las 6 secciones en los accesos y la etiqueta del botón "Cómo llegar".
2. `npm run build` y `npm run lint` sin errores nuevos.
3. Capturas con Playwright de `/`, `/finanzas` y `/normativas` a 390 px y 1280 px, en claro y oscuro.
4. Comprobar la barra transparente/vidrio al bajar en la portada y el menú móvil.
5. Comprobar que, con "reducir movimiento" activado, los bloques aparecen sin animación.

## Actualizaciones de documentación

Al terminar, `CLAUDE.md` (sección *Design system*) y la memoria del rediseño se actualizan con la paleta fusionada, Fraunces y el componente `Reveal`.
