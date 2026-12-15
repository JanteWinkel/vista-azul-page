# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Informational website for the residential condominium **Terrazas de Vista Azul** (Venezuela). All user-facing text, component names, and route names are in **Spanish**; keep new content and naming consistent with that. Deployed on Vercel (`@vercel/analytics` is mounted in the root layout).

## Commands

- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build (also the main type-check, since there is no separate `tsc` script)
- `npm run lint` — ESLint (`next/core-web-vitals` + `next/typescript`)
- `npm test` — Vitest unit tests (`**/*.test.ts`, config in `vitest.config.mts`) for the content schemas, Blob read/write, admin session, uploads and amount parsing

There are no UI tests. Both `package-lock.json` and `pnpm-lock.yaml` are committed; `pnpm-lock.yaml` is the more recently updated one.

## Architecture

Next.js 14 App Router, TypeScript, Tailwind CSS, shadcn/ui (`new-york` style, components in `components/ui/`), `lucide-react` icons, `next-themes` for dark mode. Path alias `@/*` maps to the repo root.

- **Layout chain:** `app/layout.tsx` → `ThemeProvider` → `app/provider.tsx`, which renders the fixed `Header` (`app/components/containers/header.tsx`) and offsets page content with `mt-20`. Pages render their own `<Footer />` (from `components/footer.tsx`) at the bottom.
- **Navigation:** the menu items live in `lib/nav.ts` and feed both the header and the footer. Adding a new top-level section means creating `app/<ruta>/page.tsx` and adding it there.
- **Section pattern:** each route (`calendario`, `contactos`, `finanzas`, `horarios`, `informes`, `normativas`) has a `page.tsx` that composes a `banner_<seccion>.tsx` plus section-specific components in a colocated `components/` (or `calendario_components/`) folder. Pages are mostly `'use client'`.
- **Editable content (`lib/contenido/`):** five sections are edited from the phone in the private panel `/admin` and stored as JSON in Vercel Blob: `deuda` (Finanzas), `avisos` (home), `eventos` (Calendario: weekly fixed events, holidays, religious dates), `horarios` and `contactos`.
  - `esquemas.ts` holds the zod schema of each section; `por-defecto.ts` holds the values the site showed before the panel existed. They are used whenever there is no `BLOB_READ_WRITE_TOKEN` (local dev), the section was never saved, or Blob fails, so the site never breaks. Changing a section's shape means updating its schema, its defaults and its editor together.
  - Pages read with `leerContenido(seccion)` (`leer.ts`, `unstable_cache` tagged `contenido-<seccion>` that also expires after 300 s, pages `revalidate = 3600`). Inside `unstable_cache` never pass `cache: 'no-store'` to `fetch`: Next 14 throws `DynamicServerError` during static generation and the page silently falls back to the defaults (`leer.next.test.ts` pins this with Next's real cache). If Blob fails outside the build, `leerContenido` rethrows so Next keeps serving the last good page; only during `next build` does it fall back to the defaults.
  - The panel reads with `leerContenidoEstricto` (no cache, throws on failure) through `lib/admin/leer-panel.ts`: if the saved data can't be read, the editor is not shown, so a save can never overwrite live data with the defaults.
  - `guardarContenido` (`guardar.ts`) validates, writes `contenido/<seccion>.json`, keeps a backup in `respaldos/<seccion>/` and calls `revalidateTag`, so a save shows on the site in about a minute. There is no undo button: restore a backup by hand by copying it over `contenido/<seccion>.json` in the Blob store; the site picks it up within about 5 minutes.
  - Everything else (bank accounts, reports, regulations, special notices) is still hardcoded in the components; edit the `.tsx` directly.
- **Admin panel (`app/admin/`):** one shared password, no user accounts. `lib/admin/sesion.ts` signs a 30-day `va_admin` cookie with HMAC; `(panel)/layout.tsx` calls `exigirSesion()` and every server action re-checks `haySesion()`. Uploads (PDF, JPG, PNG, WebP, 10 MB) go straight from the phone to Blob through `app/api/admin/subir/route.ts`, only into `adjuntos/` or `fotos/`. The panel is `noindex`.
- **Announcements on the home page:** notices published from the panel (`components/avisos/`) come first inside `#avisos`, newest first, and hide themselves after their «Mostrar hasta» date (Caracas time). After them, `app/page.tsx` composes the special hand-built notice components (from `app/convovatorias/` — note the misspelled folder name — and reusable ones like `components/anuncio-reutilizable-*.tsx`). Old announcements are toggled by commenting their import/JSX in or out rather than deleting them.
- **Static assets:** photos in `public/<topic>/`, PDFs (assembly minutes, letters, regulations) in `public/documents/`, linked directly by path.

### Auth and database (mostly dormant)

- `middleware.ts` runs `clerkMiddleware()` on all routes, and `app/auth/sign-in` / `sign-up` hold Clerk pages, but the root layout does **not** wrap the app in `<ClerkProvider>`. Any component using Clerk hooks (`useUser`, etc.) will need that added.
- Supabase: the client is `lib/supabaseClient.js` (throws if env vars are missing). A duplicate root-level `supabaseClient.js` also exists. The only consumer is `app/components/containers/cards/card-isSigned.tsx`, which queries the `propietarios` and `estado_de_cuenta` tables by the Clerk user's email; it is not currently rendered anywhere.
- The Supabase project no longer exists (its host does not resolve) and the Clerk keys are test keys; the editable content does not use either.
- Env vars for the panel (`.env.local` locally, project settings on Vercel): `BLOB_READ_WRITE_TOKEN` (added by Vercel when the Blob store is connected), `ADMIN_CLAVE` (the panel password) and `ADMIN_SECRETO` (at least 32 characters; changing it signs everyone out). Without `ADMIN_CLAVE`/`ADMIN_SECRETO` the panel refuses every login.
- Legacy env vars (in `.env.local`): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_KEY`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, `NEXT_PUBLIC_CLERK_SIGN_IN_URL`, `NEXT_PUBLIC_CLERK_SIGN_UP_URL`.

## Design system

The visual language is editorial (warm sand background, deep ink text, serif headings) with accents taken from the logo (petrol blue, sunflower yellow, orange). The site is a residents' portal, not a real-estate showcase. When restyling, never change the displayed information (texts, amounts, phones, dates, accounts) and never invent facts; only layout and styling.

- **Tokens:** `va-*` colors in `tailwind.config.ts`. Base: `va-arena` (#FAF9F6, page background), `va-arena-2`/`va-bruma` (#F2EEE6, panels), `va-tinta` (#0F2942, main text), `va-piedra` (#64748B, secondary text), `va-linea` (#E6E0D4, hairlines). Accents: `va-azul` (buttons, links), `va-girasol` (fill only, with `va-tinta` text on top), `va-sol` (reminders), `va-senal` (sanctions). Dark: `va-noche` background, `va-marea` panels. Dark mode is navy, not gray: the shadcn CSS variables in `app/globals.css` are tuned to match, and `primary` maps to `--brand`.
- **Fonts:** `font-display` (Fraunces, serif; use `font-semibold` for headings) for headings and big numbers, `font-legible` (Atkinson Hyperlegible, the body default) for everything else. Both are loaded in `app/layout.tsx`.
- **Shared pieces:** `components/va-ui.tsx` (`PageHero` for section banners, `PageIntro`, `SectionHeader`, `btnPrimary`/`btnOutline`, `sectionWrap`, `carouselArrow`), `components/girasol.tsx` (the logo's sunflower as SVG, used in the well-fundraising notice and footer), `components/reveal.tsx` (`Reveal`: fade-and-rise on scroll, once; never hides content in server HTML or with reduced motion), `components/inicio/` (home hero and portal links), and `lib/nav.ts` (menu items for header, footer and the home portal links).
- **Patterns:** sections are `rounded-[28px]` panels with hairline `border-va-linea` dividers instead of nested gradient cards; notices use a thick colored left rule (`va-senal` red for sanctions, `va-sol` orange for reminders); callouts that need attention use a solid `va-girasol` or `va-abismo` panel. Avoid all-caps labels, pulse animations and decorative emojis. Every colored element needs a `dark:` variant.
- **Header:** transparent over the home hero, frosted sand glass after scrolling 60 px and on every other page; `app/provider.tsx` skips the `mt-20` offset only on `/`. The mobile menu locks page scroll, keeps keyboard focus inside the header and closes with Escape.
- **Logo:** `public/logo vista azul original.png` on light backgrounds; `public/logo vista azul claro.png` (same logo with the blue turned white) over the hero photo, in dark mode and in the footer. Never put the logo in a white box.
- **Text check:** `node scripts/texto-visible.mjs guardar antes` before a restyle and `node scripts/texto-visible.mjs comparar antes` after (with the dev server running; set `BASE_URL` if it is not on port 3000) to check that no visible word, `href` or `alt` changed (failures) and to flag reordered numeric data such as swapped phones or amounts (warnings, review them by hand). It reads server HTML only: text shown after a click is not covered.
