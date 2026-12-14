# Rediseño editorial, fase 1 — Plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aplicar el sistema visual editorial (arena, tinta, acentos del logo, Fraunces + Atkinson) a todo el sitio y construir la portada nueva, sin cambiar ningún dato visible.

**Architecture:** El cambio global entra por los tokens (`tailwind.config.ts`, `app/globals.css`, la variable `--font-display`) y por las piezas compartidas (`components/va-ui.tsx`, header, footer), así que las 7 páginas cambian sin tocar sus datos. La portada (`app/page.tsx`) gana un hero a pantalla completa, un bloque de accesos al portal y un componente `Reveal` para el revelado al bajar. Un script sin dependencias compara las palabras visibles antes y después para garantizar que no cambió la información.

**Tech Stack:** Next.js 14 App Router, TypeScript, Tailwind CSS 3, `next/font/google`, `lucide-react`, Node 24 (`fetch` nativo) para el script de verificación, Playwright MCP para capturas.

**Spec:** `docs/superpowers/specs/2026-12-14-rediseno-editorial-design.md`

## Global Constraints

- Rama: `rediseno-editorial`. No tocar `main`.
- Nunca cambiar textos, montos, teléfonos, fechas ni cuentas. Únicos textos nuevos permitidos: el del hero (`Isla de Margarita · Villa Juana`, `Terrazas de Vista Azul`, `El portal de los propietarios: avisos, finanzas, normas y contactos del conjunto, en un solo lugar.`, `Avisos vigentes`, `Portal de propietarios`), el título `Portal de propietarios` de los accesos, los nombres de las 6 secciones en los accesos y `Cómo llegar`.
- Sin dependencias nuevas en `package.json`.
- Todo texto de UI, nombres de componentes y comentarios en español.
- Todo elemento con color necesita variante `dark:`. El modo oscuro es azul noche (`va-noche`), no gris.
- `va-girasol` solo como relleno con texto `va-tinta` encima; nunca como color de texto sobre fondo claro.
- Ancho máximo `max-w-5xl` en todo el sitio; el hero va a sangre completa.
- Sin etiquetas en mayúsculas sostenidas, sin animaciones de pulso, sin emojis decorativos.
- Títulos en `font-display` (Fraunces) con `font-semibold`; quitar `[font-stretch:88%]` en los archivos que se toquen (Fraunces no tiene eje de anchura).

## Review Focus

1. **"Reducir movimiento" activado:** nada debe quedar oculto ni animarse; todos los bloques se ven al cargar. → Prueba en Task 7, Step 4.
2. **Sin JavaScript o con hidratación lenta:** el HTML del servidor nunca trae contenido oculto por `Reveal`. → Prueba en Task 5, Step 7.
3. **Botón "Avisos vigentes" del hero:** el título del primer aviso no debe quedar tapado por la barra fija de 80 px. → Prueba en Task 5, Step 8.
4. **Móvil de 390 px:** el título grande del hero y los nombres grandes de los accesos no deben causar desplazamiento horizontal. → Prueba en Task 5, Step 9.
5. **Modo oscuro en archivos tocados:** cada `text-va-tinta` lleva su `dark:`; ningún texto tinta queda sobre fondo noche. → Prueba en Task 6, Step 9.

---

### Task 1: Script de texto visible y foto de referencia

Antes de cambiar nada se guarda el texto visible de las 7 páginas. Cada tarea siguiente compara contra esta foto.

**Files:**
- Create: `scripts/texto-visible.mjs`
- Modify: `.gitignore` (añadir `/.texto-visible/`)

**Interfaces:**
- Produces: comando `node scripts/texto-visible.mjs guardar <nombre>` (escribe `.texto-visible/<nombre>.json`) y `node scripts/texto-visible.mjs comparar <nombre>` (sale con código 0 si no hay diferencias no permitidas, 1 si las hay, e imprime las palabras agregadas y quitadas por ruta). Requiere `npm run dev` en `http://localhost:3000` (o `BASE_URL`).

- [ ] **Step 1: Crear el script**

`scripts/texto-visible.mjs`:

```js
// Guarda o compara las palabras visibles de cada página, tal como las entrega el servidor.
// Sirve para comprobar que un rediseño no cambió ninguna información (montos, teléfonos, fechas...).
//
// Uso (con `npm run dev` corriendo):
//   node scripts/texto-visible.mjs guardar antes     -> .texto-visible/antes.json
//   node scripts/texto-visible.mjs comparar antes    -> compara el sitio actual con esa foto
//
// Compara conjuntos de palabras con su cantidad, no su orden: mover un bloque no cuenta como
// cambio, pero cambiar "$44.30" por "$44.00" sí.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000';
const RUTAS = ['/', '/contactos', '/horarios', '/calendario', '/normativas', '/finanzas', '/informes'];
const DIR = '.texto-visible';

// Texto nuevo aprobado en el documento de diseño. Solo puede aparecer; nunca justifica que algo desaparezca.
const PERMITIDO = {
    '/': [
        'Isla de Margarita · Villa Juana',
        'Terrazas de Vista Azul',
        'El portal de los propietarios: avisos, finanzas, normas y contactos del conjunto, en un solo lugar.',
        'Avisos vigentes',
        'Portal de propietarios', // botón del hero
        'Portal de propietarios', // título de los accesos al portal
        'Contactos Horarios Calendario Normativas Finanzas Informes', // nombres en los accesos al portal
        'Cómo llegar',
    ],
};

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©' };

const decodificar = (texto) =>
    texto.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (original, e) => {
        if (e[0] === '#') {
            const hex = e[1].toLowerCase() === 'x';
            return String.fromCodePoint(parseInt(e.slice(hex ? 2 : 1), hex ? 16 : 10));
        }
        return ENTIDADES[e.toLowerCase()] ?? original;
    });

export const palabras = (html) => {
    const cuerpo = html
        .replace(/<head\b[\s\S]*?<\/head>/i, ' ')
        .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/<[^>]+>/g, ' ');
    return decodificar(cuerpo).split(/\s+/).filter(Boolean);
};

const contar = (lista) => {
    const mapa = new Map();
    for (const p of lista) mapa.set(p, (mapa.get(p) ?? 0) + 1);
    return mapa;
};

const leerSitio = async () => {
    const resultado = {};
    for (const ruta of RUTAS) {
        const respuesta = await fetch(BASE + ruta);
        if (!respuesta.ok) throw new Error(`${ruta} respondió ${respuesta.status}`);
        resultado[ruta] = palabras(await respuesta.text());
    }
    return resultado;
};

const diferencias = (antes, despues) => {
    const a = contar(antes);
    const d = contar(despues);
    const agregadas = [];
    const quitadas = [];
    for (const [p, n] of d) for (let i = (a.get(p) ?? 0); i < n; i++) agregadas.push(p);
    for (const [p, n] of a) for (let i = (d.get(p) ?? 0); i < n; i++) quitadas.push(p);
    return { agregadas, quitadas };
};

const [accion, nombre] = process.argv.slice(2);
if (!['guardar', 'comparar'].includes(accion) || !nombre) {
    console.error('Uso: node scripts/texto-visible.mjs <guardar|comparar> <nombre>');
    process.exit(2);
}

const sitio = await leerSitio();

if (accion === 'guardar') {
    await mkdir(DIR, { recursive: true });
    await writeFile(`${DIR}/${nombre}.json`, JSON.stringify(sitio, null, 2));
    console.log(`Guardado ${DIR}/${nombre}.json (${RUTAS.length} rutas).`);
    process.exit(0);
}

const foto = JSON.parse(await readFile(`${DIR}/${nombre}.json`, 'utf8'));
let hayProblemas = false;
for (const ruta of RUTAS) {
    const { agregadas, quitadas } = diferencias(foto[ruta], sitio[ruta]);
    const permitidas = contar((PERMITIDO[ruta] ?? []).flatMap((frase) => frase.split(/\s+/)));
    const noPermitidas = agregadas.filter((p) => {
        const n = permitidas.get(p) ?? 0;
        if (n === 0) return true;
        permitidas.set(p, n - 1);
        return false;
    });
    if (noPermitidas.length || quitadas.length) {
        hayProblemas = true;
        console.log(`\n${ruta}`);
        if (quitadas.length) console.log(`  quitadas:  ${quitadas.join(' | ')}`);
        if (noPermitidas.length) console.log(`  agregadas: ${noPermitidas.join(' | ')}`);
    }
}
console.log(hayProblemas ? '\nHay diferencias de texto.' : 'Sin diferencias de texto no permitidas.');
process.exit(hayProblemas ? 1 : 0);
```

- [ ] **Step 2: Ignorar las fotos de texto**

Añadir al final de `.gitignore`:

```
# fotos de texto visible (scripts/texto-visible.mjs)
/.texto-visible/
```

- [ ] **Step 3: Levantar el servidor de desarrollo**

Run (en segundo plano): `npm run dev`
Expected: `Ready` y `http://localhost:3000`. Abrir cada ruta una vez para que compile (`curl -s -o /dev/null http://localhost:3000/<ruta>` para las 7 rutas).

- [ ] **Step 4: Guardar la foto de referencia**

Run: `node scripts/texto-visible.mjs guardar antes`
Expected: `Guardado .texto-visible/antes.json (7 rutas).`

- [ ] **Step 5: Comprobar que el script es estable**

Run: `node scripts/texto-visible.mjs comparar antes`
Expected: `Sin diferencias de texto no permitidas.` y código 0. Si alguna ruta varía sola entre dos lecturas (por ejemplo, contenido que depende de la hora), anotar qué palabras y tenerlo en cuenta en las comparaciones siguientes; no cambiar el script para ocultarlo.

- [ ] **Step 6: Comprobar que el script detecta un cambio**

Cambiar temporalmente `$44.30` por `$44.31` en la línea `<dd className="font-bold text-base tabular-nums">$44.30</dd>` de `app/convovatorias/InfoRecaudacionPozo.tsx`, esperar la recarga y correr `node scripts/texto-visible.mjs comparar antes`.
Expected: código 1, con `/` → `quitadas: $44.30` y `agregadas: $44.31`. Revertir el cambio (`git checkout app/convovatorias/InfoRecaudacionPozo.tsx`) y volver a correr: `Sin diferencias...`.

- [ ] **Step 7: Commit**

```bash
git add scripts/texto-visible.mjs .gitignore
git commit -m "Script para comparar el texto visible antes y después del rediseño"
```

---

### Task 2: Tokens de color, fuentes y variables de shadcn

**Files:**
- Modify: `tailwind.config.ts` (bloque `colors.va`)
- Modify: `app/layout.tsx` (fuente de títulos)
- Modify: `app/globals.css` (variables de `:root`)

**Interfaces:**
- Produces: clases Tailwind `va-arena` (`#FAF9F6`), `va-arena-2` (`#F2EEE6`), `va-tinta` (`#0F2942`), `va-piedra` (`#64748B`); `va-linea` pasa a `#E6E0D4`; `va-bruma` pasa a `#F2EEE6`. `font-display` pasa a ser Fraunces.

- [ ] **Step 1: Actualizar la paleta en `tailwind.config.ts`**

Reemplazar el bloque `va: { ... }` por:

```ts
        // Paleta editorial: base arena/tinta con los acentos del logo de Vista Azul
        va: {
          azul: '#1B5A80',
          abismo: '#0F3450',
          noche: '#0A1C28',
          marea: '#102A3B',
          linea: '#E6E0D4',
          bruma: '#F2EEE6',
          arena: '#FAF9F6',
          'arena-2': '#F2EEE6',
          tinta: '#0F2942',
          piedra: '#64748B',
          girasol: '#F8C21A',
          sol: '#EE6A12',
          senal: '#B42318',
        },
```

- [ ] **Step 2: Cambiar la fuente de títulos a Fraunces en `app/layout.tsx`**

Reemplazar:

```tsx
import { Bricolage_Grotesque, Atkinson_Hyperlegible } from "next/font/google";
```
por:
```tsx
import { Fraunces, Atkinson_Hyperlegible } from "next/font/google";
```

y reemplazar:

```tsx
const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz", "wdth"], variable: "--font-display" });
```
por:
```tsx
const display = Fraunces({ subsets: ["latin"], axes: ["opsz"], variable: "--font-display" });
```

- [ ] **Step 3: Pasar las variables claras de shadcn a arena y tinta en `app/globals.css`**

Dentro de `:root { ... }`, reemplazar estas líneas (el resto queda igual; `.dark` no cambia):

```css
    --background: 45 29% 97%;
    --foreground: 209 63% 16%;
    --card: 0 0% 100%;
    --card-foreground: 209 63% 16%;
    --popover: 0 0% 100%;
    --popover-foreground: 209 63% 16%;
```
```css
    --secondary: 40 32% 93%;
    --secondary-foreground: 209 63% 16%;
    --muted: 40 32% 93%;
    --muted-foreground: 215 16% 47%;
    --accent: 40 32% 93%;
    --accent-foreground: 209 63% 16%;
```
```css
    --border: 40 26% 87%;
    --input: 40 22% 80%;
```

(`45 29% 97%` = `#FAF9F6`, `209 63% 16%` = `#0F2942`, `40 32% 93%` = `#F2EEE6`, `215 16% 47%` = `#64748B`, `40 26% 87%` = `#E6E0D4`.)

- [ ] **Step 4: Verificar el texto**

Run: `node scripts/texto-visible.mjs comparar antes`
Expected: `Sin diferencias de texto no permitidas.`

- [ ] **Step 5: Verificar colores y fuente en el navegador**

Con Playwright MCP: `browser_navigate` a `http://localhost:3000/finanzas`, luego `browser_evaluate`:

```js
() => ({
  fondo: getComputedStyle(document.body).backgroundColor,
  titulo: getComputedStyle(document.querySelector('h1')).fontFamily,
})
```
Expected: `fondo` = `rgb(250, 249, 246)` y `titulo` contiene `Fraunces`.

- [ ] **Step 6: Build y lint**

Run: `npm run build` y `npm run lint`
Expected: ambos sin errores. (Si `npm run build` falla por `.next` bloqueado mientras corre `npm run dev` en Windows, detener el dev server, hacer build y volver a levantarlo.)

- [ ] **Step 7: Commit**

```bash
git add tailwind.config.ts app/layout.tsx app/globals.css
git commit -m "Paleta editorial arena/tinta y Fraunces para los títulos"
```

---

### Task 3: Piezas compartidas y componente Reveal

**Files:**
- Modify: `components/va-ui.tsx` (archivo completo)
- Create: `components/reveal.tsx`

**Interfaces:**
- Consumes: tokens de Task 2.
- Produces: `export default function Reveal({ children, className }: { children: ReactNode; className?: string })` en `components/reveal.tsx`, que renderiza un `<div data-reveal="visible|oculto">`. `va-ui.tsx` mantiene exactamente los mismos nombres exportados: `PageHero`, `PageIntro`, `SectionHeader`, `btnPrimary`, `btnOutline`, `sectionWrap`, `carouselArrow`.

- [ ] **Step 1: Reescribir `components/va-ui.tsx`**

```tsx
// Piezas de diseño compartidas por todas las páginas (paleta va-*, ver tailwind.config.ts).
import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** Banner de cabecera de cada sección: foto con velo tinta y título grande abajo a la izquierda. */
export const PageHero = ({ title, image, position = "center" }: { title: string; image: string; position?: string }) => (
    <section className="max-w-5xl px-4 sm:px-6 lg:px-8 mx-auto pt-6">
        <div className="relative overflow-hidden rounded-[28px] h-52 sm:h-64 md:h-80 bg-va-tinta">
            <Image
                src={image}
                alt=""
                fill
                priority
                sizes="(min-width: 1024px) 1024px, 100vw"
                className="object-cover"
                style={{ objectPosition: position }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-va-tinta/90 via-va-tinta/30 to-transparent"></div>
            <h1 className="absolute bottom-0 left-0 p-6 md:p-10 font-display font-semibold text-white text-5xl md:text-7xl tracking-tight leading-[0.95]">
                {title}
            </h1>
        </div>
    </section>
);

/** Párrafo introductorio bajo el banner. */
export const PageIntro = ({ children }: { children: ReactNode }) => (
    <p className="mt-6 text-lg md:text-xl leading-relaxed text-va-tinta/80 dark:text-slate-300 max-w-[62ch]">
        {children}
    </p>
);

/** Encabezado de sección: antetítulo opcional, título y descripción a la derecha en escritorio. */
export const SectionHeader = ({
    kicker,
    title,
    description,
    icon: Icon,
}: {
    kicker?: ReactNode;
    title: ReactNode;
    description?: ReactNode;
    icon?: LucideIcon;
}) => (
    <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between md:gap-8">
        <div>
            {kicker && (
                <p className="flex items-center gap-2 text-sm text-va-azul dark:text-sky-300">
                    {Icon && <Icon className="w-4 h-4" />}
                    {kicker}
                </p>
            )}
            <h2 className="mt-2 font-display font-semibold tracking-tight leading-[1] text-3xl md:text-5xl text-va-tinta dark:text-white">
                {title}
            </h2>
        </div>
        {description && (
            <p className="text-va-piedra dark:text-slate-300 md:text-right max-w-[40ch]">{description}</p>
        )}
    </div>
);

/** Clases de botón reutilizables. */
export const btnPrimary =
    "inline-flex items-center justify-center gap-2 rounded-full bg-va-azul hover:bg-va-tinta hover:-translate-y-px dark:bg-sky-300 dark:hover:bg-sky-200 dark:text-va-noche text-white font-bold px-5 py-3 transition-[color,background-color,transform] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-va-azul";

export const btnOutline =
    "inline-flex items-center justify-center gap-2 rounded-full border-2 border-va-azul dark:border-sky-300 text-va-azul dark:text-sky-300 font-bold px-5 py-2.5 hover:bg-va-azul hover:text-white hover:-translate-y-px dark:hover:bg-sky-300 dark:hover:text-va-noche transition-[color,background-color,transform] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-va-azul";

/** Contenedor estándar de cada sección de página. */
export const sectionWrap = "max-w-5xl px-4 sm:px-6 lg:px-8 mx-auto py-10";

/** Flechas de carrusel con la paleta del sitio. */
export const carouselArrow =
    "bg-va-arena/95 hover:bg-white text-va-azul border-va-linea dark:bg-va-noche/90 dark:hover:bg-va-noche dark:text-sky-300 dark:border-white/15";
```

- [ ] **Step 2: Crear `components/reveal.tsx`**

```tsx
'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Revela su contenido con un fundido y un desplazamiento de 12 px cuando entra en pantalla, una sola vez.
 * - En el HTML del servidor (y sin JavaScript) el contenido siempre se ve: solo se oculta en el navegador.
 * - Lo que ya está en pantalla al cargar no se anima.
 * - Con "reducir movimiento" activado no se oculta ni se anima nada.
 */
export default function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
    const ref = useRef<HTMLDivElement>(null)
    const [oculto, setOculto] = useState(false)

    useEffect(() => {
        const elemento = ref.current
        if (!elemento || !('IntersectionObserver' in window)) return
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        if (elemento.getBoundingClientRect().top < window.innerHeight) return

        setOculto(true)
        const observador = new IntersectionObserver(
            ([entrada]) => {
                if (entrada.isIntersecting) {
                    setOculto(false)
                    observador.disconnect()
                }
            },
            { rootMargin: '0px 0px -10% 0px' }
        )
        observador.observe(elemento)
        return () => observador.disconnect()
    }, [])

    return (
        <div
            ref={ref}
            data-reveal={oculto ? 'oculto' : 'visible'}
            className={`transition-[opacity,transform] duration-500 ease-out print:opacity-100 print:translate-y-0 ${oculto ? 'opacity-0 translate-y-3' : 'opacity-100 translate-y-0'} ${className}`}
        >
            {children}
        </div>
    )
}
```

- [ ] **Step 3: Verificar el texto**

Run: `node scripts/texto-visible.mjs comparar antes`
Expected: `Sin diferencias de texto no permitidas.`

- [ ] **Step 4: Build y lint**

Run: `npm run build` y `npm run lint`
Expected: sin errores.

- [ ] **Step 5: Commit**

(`Reveal` todavía no se usa en ninguna página: sus pruebas están en Task 5, Step 7 y Task 7, Step 4.)

```bash
git add components/va-ui.tsx components/reveal.tsx
git commit -m "Piezas compartidas con la paleta editorial y componente Reveal"
```

---

### Task 4: Barra de navegación transparente/vidrio y menú móvil a pantalla completa

**Files:**
- Modify: `app/components/containers/header.tsx` (archivo completo)
- Modify: `app/provider.tsx` (archivo completo)

**Interfaces:**
- Consumes: `menuItems` de `lib/nav.ts`; `ModeToggle` de `components/mode-toggle.tsx` (botón `ghost`, hereda el color del texto del contenedor).
- Produces: en `/` el contenido empieza en `top: 0` (bajo la barra); en las demás rutas, con `mt-20`.

- [ ] **Step 1: Reescribir `app/components/containers/header.tsx`**

```tsx
'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { ModeToggle } from '@/components/mode-toggle'
import { menuItems } from '@/lib/nav'

export default function Header() {
    const pathname = usePathname()
    const esInicio = pathname === '/'
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [haBajado, setHaBajado] = useState(false)

    // En la portada la barra empieza transparente sobre el hero y pasa a vidrio al bajar.
    useEffect(() => {
        if (!esInicio) return
        const alDesplazar = () => setHaBajado(window.scrollY > 60)
        alDesplazar()
        window.addEventListener('scroll', alDesplazar, { passive: true })
        return () => window.removeEventListener('scroll', alDesplazar)
    }, [esInicio])

    // Cierra el menú móvil al cambiar de página.
    useEffect(() => {
        setIsMenuOpen(false)
    }, [pathname])

    const transparente = esInicio && !haBajado && !isMenuOpen
    const toggleMenu = () => setIsMenuOpen((abierto) => !abierto)

    return (
        <header
            className={`fixed top-0 w-full z-50 h-20 border-b transition-colors duration-300 ${transparente
                ? 'bg-transparent border-transparent text-white'
                : 'bg-va-arena/80 dark:bg-va-noche/80 backdrop-blur-md border-va-linea dark:border-white/10 text-va-tinta dark:text-white'
                }`}
        >
            <div className='max-w-5xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex justify-between items-center'>

                {/* Logo */}
                <Link
                    href="/"
                    className={`flex-shrink-0 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-va-azul ${transparente ? 'bg-white/90 px-1.5' : 'dark:bg-white dark:px-1.5'}`}
                >
                    <Image
                        src={'/logo vista azul original.png'}
                        alt='Terrazas de Vista Azul'
                        width={100}
                        height={100}
                        className="w-16 h-12 md:w-20 md:h-14 object-contain"
                        priority
                    />
                </Link>

                {/* Navegación Desktop */}
                <nav className="hidden md:flex items-center gap-1">
                    {menuItems.map((item) => {
                        const isActive = pathname === item.href
                        const estilo = transparente
                            ? (isActive ? 'bg-white text-va-tinta' : 'text-white/90 hover:bg-white/15')
                            : (isActive
                                ? 'bg-va-azul text-white dark:bg-sky-300 dark:text-va-noche'
                                : 'text-va-tinta/80 dark:text-slate-300 hover:bg-va-bruma dark:hover:bg-white/10')
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={isActive ? 'page' : undefined}
                                className={`px-4 py-2 rounded-full text-[0.95rem] font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-va-azul ${estilo}`}
                            >
                                {item.label}
                            </Link>
                        )
                    })}
                </nav>

                {/* Botones de acción */}
                <div className='flex gap-2 items-center'>
                    <ModeToggle />
                    <button
                        type="button"
                        className={`md:hidden grid place-items-center w-10 h-10 rounded-full transition-colors ${transparente ? 'hover:bg-white/15' : 'hover:bg-va-bruma dark:hover:bg-white/10'}`}
                        onClick={toggleMenu}
                        aria-expanded={isMenuOpen}
                        aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                    >
                        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Menú Móvil a pantalla completa. Usa absolute y no fixed: el backdrop-blur de la barra
                convierte al header en el contenedor de los elementos fixed. */}
            {isMenuOpen && (
                <div className="absolute top-full inset-x-0 h-[calc(100svh-5rem)] overflow-y-auto bg-va-arena dark:bg-va-noche md:hidden">
                    <nav className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col">
                        {menuItems.map((item) => {
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={toggleMenu}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={`py-4 border-b border-va-linea dark:border-white/10 font-display font-semibold text-4xl tracking-tight transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-va-azul ${isActive
                                        ? 'text-va-azul dark:text-sky-300'
                                        : 'text-va-tinta dark:text-white hover:text-va-azul dark:hover:text-sky-300'
                                        }`}
                                >
                                    {item.label}
                                </Link>
                            )
                        })}
                    </nav>
                </div>
            )}
        </header>
    )
}
```

- [ ] **Step 2: Reescribir `app/provider.tsx`**

```tsx
'use client'

import React from "react";
import { usePathname } from "next/navigation";
import Header from "./components/containers/header";

function Provider({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    // En la portada el hero queda bajo la barra fija; en las demás páginas se deja su espacio (80 px).
    return (
        <div>
            <Header />
            <div className={pathname === '/' ? undefined : 'mt-20'}>
                {children}
            </div>
        </div>
    );
}

export default Provider;
```

- [ ] **Step 3: Verificar el texto**

Run: `node scripts/texto-visible.mjs comparar antes`
Expected: `Sin diferencias de texto no permitidas.`

- [ ] **Step 4: Verificar la barra en una página interna**

Playwright MCP: `browser_resize` a 1280×800, `browser_navigate` a `http://localhost:3000/normativas`, `browser_take_screenshot`.
Expected: barra en vidrio arena con textos tinta; el banner de la página empieza debajo de la barra (no tapado).

- [ ] **Step 5: Verificar el menú móvil**

`browser_resize` a 390×844, navegar a `/normativas`, `browser_click` en el botón "Abrir menú", `browser_take_screenshot`.
Expected: el menú cubre toda la pantalla bajo la barra, con los 7 enlaces en Fraunces grande; "Normativas" en azul. Clic en "Finanzas": navega y el menú se cierra.

- [ ] **Step 6: Build y lint**

Run: `npm run build` y `npm run lint`
Expected: sin errores.

- [ ] **Step 7: Commit**

```bash
git add app/components/containers/header.tsx app/provider.tsx
git commit -m "Barra transparente en la portada, vidrio al bajar y menú móvil a pantalla completa"
```

(En la portada la barra transparente todavía queda sobre el primer aviso, sin hero; se ve bien al terminar Task 5.)

---

### Task 5: Portada nueva — hero, accesos al portal y orden de bloques

**Files:**
- Create: `components/inicio/hero-inicio.tsx`
- Create: `components/inicio/accesos-portal.tsx`
- Modify: `app/page.tsx` (archivo completo)
- Modify: `app/convovatorias/InfoRecaudacionPozo.tsx` (título `<h1>` → `<h2>`, subtítulo `<h2>` → `<h3>`)

**Interfaces:**
- Consumes: `Reveal` (`@/components/reveal`), `menuItems` (`@/lib/nav`).
- Produces: `export default function HeroInicio()`, `export default function AccesosPortal()`; contenedor `id="avisos"` en la portada.

- [ ] **Step 1: Crear `components/inicio/hero-inicio.tsx`**

```tsx
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowRight } from 'lucide-react'

/** Hero de la portada: foto del conjunto a pantalla completa con el título del sitio. */
export default function HeroInicio() {
    return (
        <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-va-tinta font-legible">
            <Image
                src="/fotos-carousel/vista_piscina_2.jpg"
                alt=""
                fill
                priority
                sizes="100vw"
                className="-z-10 object-cover"
                style={{ objectPosition: '50% 45%' }}
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-va-tinta via-va-tinta/45 to-va-tinta/15" aria-hidden="true"></div>

            <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-14 md:pb-20 text-white">
                <p className="text-sm md:text-base text-white/80">Isla de Margarita · Villa Juana</p>
                <h1 className="mt-3 font-display font-semibold tracking-tight leading-[0.95] text-5xl sm:text-6xl md:text-8xl max-w-[12ch] text-balance">
                    Terrazas de Vista Azul
                </h1>
                <p className="mt-5 text-lg md:text-xl leading-relaxed text-white/85 max-w-[48ch]">
                    El portal de los propietarios: avisos, finanzas, normas y contactos del conjunto, en un solo lugar.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                    <a
                        href="#avisos"
                        className="inline-flex items-center gap-2 rounded-full bg-va-girasol text-va-tinta font-bold px-5 py-3 hover:bg-white hover:-translate-y-px transition-[color,background-color,transform] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        Avisos vigentes
                        <ArrowDown className="w-4 h-4" />
                    </a>
                    <Link
                        href="/finanzas"
                        className="inline-flex items-center gap-2 rounded-full border-2 border-white/70 text-white font-bold px-5 py-2.5 hover:bg-white hover:text-va-tinta hover:-translate-y-px transition-[color,background-color,transform] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        Portal de propietarios
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        </section>
    )
}
```

(El hero es siempre oscuro por la foto, igual en modo claro y oscuro; por eso no lleva variantes `dark:`.)

- [ ] **Step 2: Crear `components/inicio/accesos-portal.tsx`**

```tsx
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { menuItems } from '@/lib/nav'

/** Accesos a las secciones del portal, como índice editorial al final de la portada. */
export default function AccesosPortal() {
    const secciones = menuItems.filter((item) => item.href !== '/')

    return (
        <section className="max-w-5xl px-4 sm:px-6 lg:px-8 mx-auto py-16 font-legible">
            <h2 className="font-display font-semibold tracking-tight leading-[1] text-4xl md:text-6xl text-va-tinta dark:text-white">
                Portal de propietarios
            </h2>
            <ul className="mt-8 border-t border-va-linea dark:border-white/10">
                {secciones.map((item) => (
                    <li key={item.href} className="border-b border-va-linea dark:border-white/10">
                        <Link
                            href={item.href}
                            className="group flex items-center justify-between gap-4 py-5 md:py-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-va-azul"
                        >
                            <span className="font-display font-medium tracking-tight text-3xl md:text-5xl text-va-tinta dark:text-white group-hover:text-va-azul dark:group-hover:text-sky-300 transition-colors">
                                {item.label}
                            </span>
                            <ArrowUpRight className="w-6 h-6 md:w-8 md:h-8 flex-shrink-0 text-va-piedra dark:text-slate-400 group-hover:text-va-azul dark:group-hover:text-sky-300 group-hover:translate-x-1 group-hover:-translate-y-1 transition-[color,transform] duration-200" />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
```

- [ ] **Step 3: Reescribir `app/page.tsx`**

Se mantienen los avisos antiguos comentados, como es costumbre en el proyecto.

```tsx
'use client'
import Eventos from "@/components/accesos-directos";
import Footer from "@/components/footer";
//import DiaTrabajador from "@/components/trabajador";
//import AnuncioCenso from "@/components/anuncio_censo_mascotas";
//import InformesAsamblea from "./informes/components/informes";
import InfoUbicacion from "@/components/direccion";
// import PagosSinIdentificar from "@/components/anuncio-reutilizable-2";
import InfoBloqueoControl from "./convovatorias/asamblea";
import InfoRecaudacionPozo from "./convovatorias/InfoRecaudacionPozo";
import InformeGestion2526 from "./informes/components/informe_gestion_2025-2026";
import HeroInicio from "@/components/inicio/hero-inicio";
import AccesosPortal from "@/components/inicio/accesos-portal";
import Reveal from "@/components/reveal";

export default function Home() {
  return (
    <main>
      <HeroInicio />

      {/* Avisos vigentes: destino del botón del hero */}
      <div id="avisos" className="scroll-mt-20 pt-10">
        <Reveal><InfoRecaudacionPozo /></Reveal>
        <Reveal><InformeGestion2526 /></Reveal>
        <Reveal><InfoBloqueoControl /></Reveal>
        {/*<PagosSinIdentificar /> */}
        {/*<DiaTrabajador />*/}
      </div>

      <Reveal><Eventos /></Reveal>
      <Reveal><InfoUbicacion /></Reveal>
      <Reveal><AccesosPortal /></Reveal>
      <Footer />
    </main>
  );
};
```

- [ ] **Step 4: Un solo `<h1>` en la portada**

En `app/convovatorias/InfoRecaudacionPozo.tsx`, reemplazar:

```tsx
                    <h1 className="mt-10 md:mt-3 font-display font-extrabold tracking-tight leading-[0.95] text-[2.6rem] sm:text-5xl md:text-7xl max-w-[11ch] [font-stretch:88%]">
                        Perforación del tercer pozo
                    </h1>
```
por:
```tsx
                    <h2 className="mt-10 md:mt-3 font-display font-semibold tracking-tight leading-[0.95] text-[2.6rem] sm:text-5xl md:text-7xl max-w-[11ch]">
                        Perforación del tercer pozo
                    </h2>
```

y reemplazar:

```tsx
                        <h2 className="flex items-center gap-2 font-display font-bold text-xl">
                            <Users className="w-5 h-5 text-va-azul dark:text-sky-300" />
                            Responsables de recaudación
                        </h2>
```
por:
```tsx
                        <h3 className="flex items-center gap-2 font-display font-semibold text-xl">
                            <Users className="w-5 h-5 text-va-azul dark:text-sky-300" />
                            Responsables de recaudación
                        </h3>
```

- [ ] **Step 5: Verificar el texto**

Run: `node scripts/texto-visible.mjs comparar antes`
Expected: `Sin diferencias de texto no permitidas.` (las palabras del hero, "Portal de propietarios" y los 6 nombres de sección están en `PERMITIDO`; "Cómo llegar" todavía no aparece, y eso no es un error). Si aparece cualquier otra palabra agregada o quitada, corregir el componente; no ampliar `PERMITIDO`.

- [ ] **Step 6: Verificar un solo `<h1>`**

Playwright MCP: navegar a `http://localhost:3000/` y `browser_evaluate`: `() => document.querySelectorAll('h1').length`
Expected: `1`.

- [ ] **Step 7: El HTML del servidor no trae contenido oculto (Review Focus 2)**

Run: `curl -s http://localhost:3000/ | grep -o 'data-reveal="oculto"' | wc -l`
Expected: `0`. Y `curl -s http://localhost:3000/ | grep -o 'data-reveal="visible"' | wc -l` → `6`. (Se usa `grep -o | wc -l` y no `grep -c`, porque Next entrega el HTML en una sola línea.)

- [ ] **Step 8: El botón "Avisos vigentes" no tapa el primer aviso (Review Focus 3)**

Playwright MCP a 390×844: navegar a `/`, `browser_click` en el enlace "Avisos vigentes", esperar 1 s y `browser_evaluate`:

```js
() => {
  const titulo = [...document.querySelectorAll('h2')].find((h) => h.textContent.includes('Perforación del tercer pozo'));
  return Math.round(titulo.getBoundingClientRect().top);
}
```
Expected: un número mayor o igual que `80` (el título queda bajo la barra fija, no detrás).

- [ ] **Step 9: Sin desplazamiento horizontal en móvil (Review Focus 4)**

A 390×844, en `/`, desplazar hasta el final (`browser_evaluate`: `() => window.scrollTo(0, document.body.scrollHeight)`) y luego `browser_evaluate`: `() => document.documentElement.scrollWidth <= window.innerWidth`
Expected: `true`. Repetir a 320×700: `true`.

- [ ] **Step 10: Capturas de la portada**

`browser_take_screenshot` a 390×844 y 1280×800 con la página arriba del todo.
Expected: hero a pantalla completa con la foto, barra transparente con enlaces blancos y logo sobre fondo blanco, título en Fraunces, botón girasol y botón con borde blanco. Desplazar 200 px: la barra pasa a vidrio arena con textos tinta.

- [ ] **Step 11: Build y lint**

Run: `npm run build` y `npm run lint`
Expected: sin errores.

- [ ] **Step 12: Commit**

```bash
git add components/inicio app/page.tsx app/convovatorias/InfoRecaudacionPozo.tsx
git commit -m "Portada nueva: hero a pantalla completa, avisos, accesos al portal y revelado al bajar"
```

---

### Task 6: Estilo editorial en los bloques de la portada y el footer

Solo clases; ningún texto cambia, salvo el nuevo botón "Cómo llegar".

**Files:**
- Modify: `app/convovatorias/InfoRecaudacionPozo.tsx`
- Modify: `app/convovatorias/asamblea.tsx`
- Modify: `app/informes/components/informe_gestion_2025-2026.tsx` (también se ve en `/informes`)
- Modify: `components/accesos-directos.tsx`
- Modify: `components/secction_clima.tsx`
- Modify: `components/direccion.tsx`
- Modify: `components/footer.tsx`

**Interfaces:**
- Consumes: `btnPrimary`, `btnOutline` de `@/components/va-ui`; tokens de Task 2.

- [ ] **Step 1: `InfoRecaudacionPozo.tsx`**

Reemplazar `rounded-[28px] bg-va-abismo text-white shadow-[0_24px_60px_-30px_rgba(15,52,80,0.7)]` por `rounded-[28px] bg-va-tinta text-white shadow-[0_24px_60px_-30px_rgba(15,41,66,0.7)]`.

Reemplazar `rounded-[22px] bg-white dark:bg-va-marea text-slate-800 dark:text-slate-100` por `rounded-[22px] bg-white dark:bg-va-marea text-va-tinta dark:text-slate-100`.

- [ ] **Step 2: `asamblea.tsx`**

Reemplazar `mt-2 font-display font-extrabold tracking-tight leading-[0.95] text-4xl md:text-6xl text-slate-900 dark:text-white [font-stretch:88%]` por `mt-2 font-display font-semibold tracking-tight leading-[1] text-4xl md:text-6xl text-va-tinta dark:text-white`.

Reemplazar `font-display font-extrabold text-6xl md:text-7xl leading-none py-3 text-slate-900 dark:text-white` por `font-display font-semibold text-6xl md:text-7xl leading-none py-3 text-va-tinta dark:text-white`.

Luego reemplazar **todas** las apariciones restantes de `text-slate-900 dark:text-white` por `text-va-tinta dark:text-white` (Edit con `replace_all: true`).

- [ ] **Step 3: `informe_gestion_2025-2026.tsx`**

Reemplazar `font-display font-bold text-xl leading-snug text-slate-900 dark:text-white` por `font-display font-semibold text-xl leading-snug text-va-tinta dark:text-white`.

- [ ] **Step 4: `accesos-directos.tsx` (bento de áreas sociales)**

Reemplazos, uno por uno:

| Antes | Después |
|---|---|
| `mx-auto py-10 font-legible` | `mx-auto py-16 font-legible` |
| `mt-2 font-display font-extrabold tracking-tight leading-[0.95] text-4xl md:text-5xl text-slate-900 dark:text-white [font-stretch:88%]` | `mt-2 font-display font-semibold tracking-tight leading-[1] text-4xl md:text-5xl text-va-tinta dark:text-white` |
| `mt-8 grid grid-cols-2 md:grid-cols-4 gap-3` | `mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4` |
| `group relative overflow-hidden rounded-2xl bg-va-bruma` | `group relative overflow-hidden rounded-3xl bg-va-bruma` |
| `duration-700 ease-out group-hover:scale-105` | `duration-700 ease-out group-hover:scale-[1.04]` |
| `bg-gradient-to-t from-va-abismo/80 via-transparent to-transparent` | `bg-gradient-to-t from-va-tinta/80 via-transparent to-transparent` |
| `absolute bottom-0 left-0 p-4 font-display font-bold text-white text-lg md:text-xl leading-tight` | `absolute bottom-0 left-0 p-4 md:p-5 font-display font-semibold text-white text-xl md:text-2xl leading-tight` |
| `mt-8 text-center text-sm text-slate-500 dark:text-slate-400` | `mt-8 text-center text-sm text-va-piedra dark:text-slate-400` |

- [ ] **Step 5: `secction_clima.tsx`**

| Antes | Después |
|---|---|
| `font-display font-bold text-2xl md:text-3xl leading-tight text-slate-900 dark:text-white max-w-[24ch]` | `font-display font-semibold text-2xl md:text-3xl leading-tight text-va-tinta dark:text-white max-w-[24ch]` |
| `mt-2 font-display font-bold text-xl text-va-azul dark:text-sky-300` | `mt-2 font-display font-semibold text-xl text-va-azul dark:text-sky-300` |
| `mt-5 text-slate-700 dark:text-slate-300 leading-relaxed max-w-[60ch]` | `mt-5 text-va-tinta/80 dark:text-slate-300 leading-relaxed max-w-[60ch]` |

- [ ] **Step 6: `direccion.tsx` (ubicación + "Cómo llegar")**

Reemplazar la importación de iconos:

```tsx
import {
    MapPin,
    Copy,
    Check,
} from 'lucide-react';
```
por:
```tsx
import {
    MapPin,
    Copy,
    Check,
    Navigation,
} from 'lucide-react';
import { btnOutline, btnPrimary } from '@/components/va-ui';
```

Debajo de la línea `const DIRECCION_COMPLETA = ...;`, añadir:

```tsx
// Abre Google Maps buscando la dirección. Si se obtiene el enlace exacto de la entrada, reemplazar aquí.
const COMO_LLEGAR_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DIRECCION_COMPLETA)}`;
```

Reemplazos de clases:

| Antes | Después |
|---|---|
| `mx-auto py-10 font-legible` | `mx-auto py-16 font-legible` |
| `mt-2 font-display font-extrabold tracking-tight leading-[0.95] text-4xl md:text-5xl text-slate-900 dark:text-white [font-stretch:88%] max-w-[18ch]` | `mt-2 font-display font-semibold tracking-tight leading-[1] text-4xl md:text-5xl text-va-tinta dark:text-white max-w-[18ch]` |
| `mt-1 font-display font-bold text-xl md:text-2xl text-slate-900 dark:text-white leading-tight` (2 apariciones, `replace_all: true`) | `mt-1 font-display font-semibold text-xl md:text-2xl text-va-tinta dark:text-white leading-tight` |
| `mt-6 rounded-2xl border-2 border-dashed border-va-azul/40 dark:border-sky-300/30 bg-va-bruma dark:bg-white/5 p-5 md:p-6` | `mt-6 rounded-[28px] bg-va-bruma dark:bg-white/5 p-6 md:p-8` |
| `mt-2 text-lg md:text-xl leading-relaxed text-slate-900 dark:text-white max-w-[56ch]` | `mt-2 font-display text-xl md:text-2xl leading-snug text-va-tinta dark:text-white max-w-[48ch]` |

Reemplazar el botón de copiar:

```tsx
                    <button
                        onClick={copiarDireccion}
                        className="self-start md:self-auto flex-shrink-0 inline-flex items-center gap-2 rounded-full bg-va-azul hover:bg-va-abismo text-white text-sm font-bold px-5 py-2.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-va-azul"
                    >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copied ? "¡Copiada!" : "Copiar dirección"}
                    </button>
```
por:
```tsx
                    <div className="self-start md:self-auto flex flex-wrap gap-2 flex-shrink-0">
                        <button onClick={copiarDireccion} className={`${btnPrimary} text-sm`}>
                            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            {copied ? "¡Copiada!" : "Copiar dirección"}
                        </button>
                        <a href={COMO_LLEGAR_URL} target="_blank" rel="noopener noreferrer" className={`${btnOutline} text-sm`}>
                            <Navigation className="w-4 h-4" />
                            Cómo llegar
                        </a>
                    </div>
```

- [ ] **Step 7: `footer.tsx`**

| Antes | Después |
|---|---|
| `relative overflow-hidden mt-16 bg-va-abismo text-white font-legible` | `relative overflow-hidden mt-20 bg-va-tinta text-white font-legible` |
| `font-bold text-sky-100 hover:text-va-girasol transition-colors` | `font-display font-medium text-lg text-white/85 hover:text-va-girasol transition-colors` |

(El footer es siempre oscuro, igual en ambos modos.)

- [ ] **Step 8: Verificar el texto**

Run: `node scripts/texto-visible.mjs comparar antes`
Expected: `Sin diferencias de texto no permitidas.` (ahora "Cómo llegar" ya aparece y está permitido).

- [ ] **Step 9: Cada `text-va-tinta` lleva su variante oscura (Review Focus 5)**

Run:
```bash
grep -rn "text-va-tinta" app components | grep -v "dark:" | grep -v "hover:text-va-tinta" | grep -v "text-va-tinta/80 dark"
```
Expected: solo líneas donde el fondo es siempre claro en ambos modos: el botón girasol del hero (`bg-va-girasol text-va-tinta`) y el enlace activo de la barra transparente (`bg-white text-va-tinta`). Cualquier otra línea: añadir `dark:text-white` (o `dark:text-slate-100` si es texto de cuerpo).

- [ ] **Step 10: "Cómo llegar" abre la dirección correcta**

Playwright MCP en `/`: `browser_evaluate`: `() => decodeURIComponent([...document.querySelectorAll('a')].find(a => a.textContent.includes('Cómo llegar')).href)`
Expected: `https://www.google.com/maps/search/?api=1&query=Urbanización Terrazas de Vista Azul, Sector Villa Juana, Parroquia Francisco Fajardo, Municipio García, Estado Nueva Esparta`.

- [ ] **Step 11: Build y lint**

Run: `npm run build` y `npm run lint`
Expected: sin errores.

- [ ] **Step 12: Commit**

```bash
git add app/convovatorias/InfoRecaudacionPozo.tsx app/convovatorias/asamblea.tsx app/informes/components/informe_gestion_2025-2026.tsx components/accesos-directos.tsx components/secction_clima.tsx components/direccion.tsx components/footer.tsx
git commit -m "Estilo editorial en avisos, áreas sociales, ubicación y footer; botón Cómo llegar"
```

---

### Task 7: Verificación visual completa y documentación

**Files:**
- Modify: `CLAUDE.md` (sección *Design system*)
- Modify: `C:\Users\janpa\.claude\projects\C--Users-janpa-OneDrive-Desktop-Documentos-Jan-next-projects-vista-azul-db\memory\redesign-vista-azul.md`

- [ ] **Step 1: Capturas en claro**

Playwright MCP, `browser_emulate_media` con `colorScheme: 'light'`. Para `/`, `/finanzas` y `/normativas`, a 390×844 y 1280×800: `browser_navigate`, desplazar hasta el final y volver arriba (para que `Reveal` muestre todo), `browser_take_screenshot` con `fullPage: true`.
Expected: fondo arena, títulos en Fraunces, sin textos cortados ni superpuestos, sin bloques invisibles.

- [ ] **Step 2: Capturas en oscuro**

Igual que el Step 1 con `colorScheme: 'dark'` (el tema por defecto es "system", así que sigue la preferencia emulada).
Expected: fondo azul noche, ningún texto tinta sobre fondo noche, paneles `va-marea`.

- [ ] **Step 3: Barra al bajar**

En `/` a 1280×800: captura arriba del todo (barra transparente, enlaces blancos) y tras `window.scrollTo(0, 300)` (barra en vidrio, enlaces tinta). Repetir en oscuro (vidrio noche, enlaces claros).

- [ ] **Step 4: "Reducir movimiento" (Review Focus 1)**

`browser_emulate_media` con `reducedMotion: 'reduce'`, navegar a `/` y, sin desplazar, `browser_evaluate`: `() => document.querySelectorAll('[data-reveal="oculto"]').length`
Expected: `0`.

Sin `reducedMotion` (`'no-preference'`), recargar `/` y evaluar lo mismo arriba del todo: mayor que `0`. Desplazar hasta el final en pasos de 400 px (`window.scrollBy(0, 400)` repetido hasta llegar abajo) y volver a evaluar: `0`.

- [ ] **Step 5: Comparación final de texto**

Run: `node scripts/texto-visible.mjs comparar antes`
Expected: `Sin diferencias de texto no permitidas.`

- [ ] **Step 6: Actualizar `CLAUDE.md`**

En la sección `## Design system`, reemplazar el primer párrafo y las viñetas **Tokens** y **Fonts** por:

```markdown
The visual language is editorial (warm sand background, deep ink text, serif headings) with accents taken from the logo (petrol blue, sunflower yellow, orange). When restyling, never change the displayed information (texts, amounts, phones, dates, accounts); only layout and styling.

- **Tokens:** `va-*` colors in `tailwind.config.ts`. Base: `va-arena` (#FAF9F6, page background), `va-arena-2`/`va-bruma` (#F2EEE6, panels), `va-tinta` (#0F2942, main text), `va-piedra` (#64748B, secondary text), `va-linea` (#E6E0D4, hairlines). Accents: `va-azul` (buttons, links), `va-girasol` (fill only, with `va-tinta` text on top), `va-sol` (reminders), `va-senal` (sanctions). Dark: `va-noche` background, `va-marea` panels. Dark mode is navy, not gray: the shadcn CSS variables in `app/globals.css` are tuned to match, and `primary` maps to `--brand`.
- **Fonts:** `font-display` (Fraunces, serif, use `font-semibold` for headings) for headings and big numbers, `font-legible` (Atkinson Hyperlegible, the body default) for everything else. Both are loaded in `app/layout.tsx`.
```

En la viñeta **Shared pieces**, añadir al final: `, components/reveal.tsx (\`Reveal\`: fade-and-rise on scroll, once; never hides content in server HTML or with reduced motion), components/inicio/ (home hero and portal links)`.

Añadir una viñeta nueva al final de la sección:

```markdown
- **Header:** transparent over the home hero, frosted sand glass after scrolling 60 px and on every other page; `app/provider.tsx` skips the `mt-20` offset only on `/`.
- **Text check:** `node scripts/texto-visible.mjs guardar antes` before a restyle and `node scripts/texto-visible.mjs comparar antes` after (with `npm run dev` running) to prove no displayed word changed.
```

- [ ] **Step 7: Actualizar la memoria del rediseño**

En `redesign-vista-azul.md`, cambiar la `description` a `"Approved editorial redesign (sand/ink base + logo accents, Fraunces + Atkinson); site stays a residents' portal; restyle only, never change displayed info or invent data"` y reemplazar el párrafo **How to apply** por:

```markdown
**How to apply:** Phase 1 (2026-12-14, branch `rediseno-editorial`): sand/ink base with logo accents (not the prompt's terracotta), Fraunces semibold headings + Atkinson body, `Reveal` on scroll, transparent-to-glass header. The site stays a residents' portal, not a real-estate showcase. Never invent facts (townhouse specs, travel times, 24/7 security, "guaranteed water") — use only data already on the site. Phase 2 (each other section polished one by one) gets its own spec. Run `scripts/texto-visible.mjs` before and after every restyle.
```

- [ ] **Step 8: Build y lint finales**

Run: `npm run build` y `npm run lint`
Expected: sin errores.

- [ ] **Step 9: Commit**

```bash
git add CLAUDE.md
git commit -m "Documentar el sistema visual editorial en CLAUDE.md"
```

(La memoria vive fuera del repo; no se incluye en el commit.)
