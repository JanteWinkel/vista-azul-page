# Edición de contenido desde el teléfono: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que el propietario edite desde el teléfono la deuda, los avisos, los eventos, los horarios y los contactos en `/admin`, y que el sitio público lo muestre sin publicar código.

**Architecture:** Un JSON por sección en Vercel Blob, validado con zod. Las páginas públicas pasan a ser componentes de servidor que leen la sección con `unstable_cache` etiquetado y pasan los datos por props a los componentes de cliente actuales. Si falta Blob o un dato viene mal, usan los valores por defecto (los datos de hoy, movidos a `lib/contenido/por-defecto.ts`). El panel `/admin` se protege con una clave (`ADMIN_CLAVE`) y una cookie firmada. Guardar es una Server Action que valida, escribe, deja un respaldo e invalida la etiqueta.

**Tech Stack:** Next.js 14.2.14 App Router, TypeScript, Tailwind (`va-*`), `@vercel/blob` ^1, `zod` ^3, `vitest` (nuevo, solo desarrollo).

**Spec:** `docs/superpowers/specs/2026-12-14-edicion-contenido-design.md`

## Global Constraints

- Trabajo en la rama `edicion-contenido`, creada desde `main`. Nunca hacer commit directo en `main` ni push sin que lo pida el propietario.
- Textos, nombres de componentes, funciones y archivos nuevos en español.
- Sistema visual `va-*` de `CLAUDE.md`, con variante `dark:` en todo lo que tenga color. Paneles `rounded-[28px]`, títulos `font-display font-semibold`.
- La migración no cambia nada visible: `BASE_URL=http://localhost:3001 node scripts/texto-visible.mjs comparar actual` debe decir "Sin diferencias de texto no permitidas." al final de cada tarea que toque páginas públicas.
- Variables de entorno, con estos nombres exactos: `BLOB_READ_WRITE_TOKEN` (la crea Vercel al conectar Blob), `ADMIN_CLAVE` y `ADMIN_SECRETO` (al menos 32 caracteres).
- Rutas en Blob: `contenido/<seccion>.json`, `respaldos/<seccion>/<fecha-hora>.json`, `adjuntos/…` y `fotos/…`. Etiqueta de caché: `contenido-<seccion>`. Secciones: `deuda`, `avisos`, `eventos`, `horarios` y `contactos`.
- Sesión: cookie `va_admin`, `httpOnly`, `secure` en producción, `sameSite=lax`, `path=/`, 30 días. Espera de 2 s tras una clave incorrecta.
- Adjuntos: solo `application/pdf`, `image/jpeg`, `image/png` e `image/webp`, hasta 10 MB (10 * 1024 * 1024 bytes).
- Páginas públicas que leen contenido: `export const revalidate = 3600`, como red de seguridad.
- En esta máquina, Next se ejecuta con el binario del proyecto: `node node_modules/next/dist/bin/next dev -p 3001` y `node node_modules/next/dist/bin/next build` (el 3000 es de otro proyecto). Pruebas: `node node_modules/vitest/vitest.mjs run`. Tipos: `node node_modules/typescript/bin/tsc --noEmit`. Lint: `npm run -s lint`.
- Dependencias con `pnpm add` (el `node_modules` es de pnpm) y después `npm install --package-lock-only`, para que `package-lock.json` también quede al día. Vercel puede usar cualquiera de los dos lockfiles.

## Review Focus

1. Un monto escrito con coma decimal o con puntos de miles ("42406,61", "42.406,61") se guarda como 42406.61, y uno ilegible ("42,4,06") se rechaza con un mensaje. Nunca se guarda multiplicado ni dividido. Prueba `leerMonto` en la Task 9.
2. Si Blob falla (red o error 500) durante una regeneración, la falla no queda en caché: la función cacheada lanza el error, y la página usa los valores por defecto solo en ese render. Prueba en la Task 2.
3. Una cookie alterada, vencida o firmada con un `ADMIN_SECRETO` anterior se rechaza, y con `ADMIN_CLAVE` vacía nadie entra. Pruebas en la Task 3.
4. Un aviso con `mostrarHasta` igual a hoy en Caracas se sigue mostrando aunque en UTC ya sea mañana (por ejemplo, 2026-12-15T03:30Z sigue siendo 2026-12-14). Prueba en la Task 7.
5. `guardarSeccion` con una sección inexistente, o con los datos de una sección bajo el nombre de otra, se rechaza sin escribir nada. Prueba en la Task 4.

---

### Task 1: Dependencias, pruebas y forma de los datos

**Files:**
- Modify: `package.json`, `pnpm-lock.yaml`, `package-lock.json`
- Create: `vitest.config.ts`, `lib/contenido/esquemas.ts`, `lib/contenido/por-defecto.ts`
- Test: `lib/contenido/esquemas.test.ts`

**Interfaces:**
- Produces:
  - `SECCIONES = ['deuda', 'avisos', 'eventos', 'horarios', 'contactos'] as const` y `type Seccion`.
  - `esquemas: { [S in Seccion]: z.ZodType<Contenido[S]> }`.
  - Tipos `Deuda`, `Aviso`, `Avisos`, `EventoFijo`, `Eventos`, `AreaHorario`, `Horarios`, `Contacto`, `Contactos` y `type Contenido = { deuda: Deuda; avisos: Avisos; eventos: Eventos; horarios: Horarios; contactos: Contactos }`.
  - `POR_DEFECTO: Contenido`.
  - `DIAS_SEMANA = ['lunes','martes','miercoles','jueves','viernes','sabado','domingo'] as const` y `type DiaSemana`.

- [ ] **Step 1:** `git switch -c edicion-contenido`. Instala con `pnpm add @vercel/blob@^1 zod@^3` y `pnpm add -D vitest`. Después ejecuta `npm install --package-lock-only`. Agrega el script `"test": "vitest run"`. Crea `vitest.config.ts` con el alias `@` apuntando a la raíz y `environment: 'node'`.
- [ ] **Step 2: Escribe las pruebas que fallan** en `lib/contenido/esquemas.test.ts`:
  - `cada sección por defecto cumple su esquema`: para cada `s` de `SECCIONES`, `esquemas[s].safeParse(POR_DEFECTO[s]).success === true`.
  - `deuda rechaza montos negativos o no finitos`: `{fecha:'10/07/2026', primeraEtapa:-1, segundaEtapa:0}` y `primeraEtapa: Infinity` dan `success === false`.
  - `aviso rechaza un tipo desconocido`: un aviso válido con `tipo:'urgente'` falla. Con `'recordatorio' | 'sancion' | 'informativo'` pasa.
  - `fechas ISO`: `feriados[0].fecha = '16/02/2026'` falla y `'2026-02-16'` pasa. `mostrarHasta: '2026-13-01'` falla.
  - `por defecto conserva los datos de hoy`: `POR_DEFECTO.deuda` es `{ fecha: '10/07/2026', primeraEtapa: 42406.61, segundaEtapa: 16445.95 }`. `POR_DEFECTO.eventos.fijos[1]` es `{ titulo: 'Atención a propietarios en oficina', dias: ['jueves'], horario: '04:00 PM - 07:00 PM', excluirFeriados: true }`. `POR_DEFECTO.contactos.categorias[0].contactos[1].telefonos` es `['(0414) 563.19.06']`. `POR_DEFECTO.avisos` es `[]`.
- [ ] **Step 3:** Corre `node node_modules/vitest/vitest.mjs run lib/contenido`. Esperado: FAIL porque los módulos no existen.
- [ ] **Step 4:** Implementa `esquemas.ts` con zod, con estas formas (todos los textos con `.trim()` y un máximo razonable: títulos ≤ 120, textos ≤ 5000):
  - `Deuda { fecha: string; primeraEtapa: number; segundaEtapa: number }`, con montos finitos ≥ 0.
  - `Aviso { id: string; creado: string /* ISO date-time */; titulo; fecha: string; tipo; texto; adjunto?: { url: https; nombre; tipo: 'pdf'|'foto' }; mostrarHasta?: 'YYYY-MM-DD'; visible: boolean }` y `Avisos = Aviso[]`.
  - `EventoFijo { titulo; dias: DiaSemana[] (≥1); horario; excluirFeriados: boolean }` y `Eventos { fijos: EventoFijo[]; feriados: { fecha: 'YYYY-MM-DD'; titulo }[]; religiosas: { fecha; titulo; nota }[] }`.
  - `AreaHorario { area; descripcion?; foto?; horarios: { dia; horas }[]; cerrado: string[] }` y `Horarios { areas: AreaHorario[] }`.
  - `Contacto { nombre; telefonos: string[]; whatsapp: string[]; correos: string[]; notas? }` y `Contactos { categorias: { categoria; contactos: Contacto[] }[] }`.

  En `por-defecto.ts`, copia valor por valor los datos de `app/finanzas/components/deudas.tsx`, `app/calendario/calendario_components/eventos.tsx` (eventos fijos y feriados), `eventos_religiosos.tsx` (el campo `emoji` pasa a `nota`), `app/horarios/components/horarios.tsx` (`image` pasa a `foto`, `closedDays` a `cerrado` con `[]` si no hay) y `app/contactos/components/listado.tsx` (cada `string | string[]` pasa a arreglo y `wa_phone` a `whatsapp`). Los días de los eventos fijos van como `DiaSemana`: Bombeo `['lunes','miercoles','viernes']`, Atención `['jueves']` con `excluirFeriados: true`. Agrega `{ fecha: '2026-01-01', titulo: 'Año Nuevo' }` al inicio de los feriados: hoy solo existe en el calendario grande, y la Task 6 unifica las dos fuentes.
- [ ] **Step 5:** Corre las pruebas. Esperado: PASS. Corre también la revisión de tipos.
- [ ] **Step 6:** Commit con el mensaje `Esquemas y datos por defecto del contenido editable; vitest`.

### Task 2: Lectura del contenido

**Files:**
- Create: `lib/contenido/leer.ts`
- Test: `lib/contenido/leer.test.ts`

**Interfaces:**
- Consumes: `SECCIONES`, `Seccion`, `Contenido`, `esquemas` y `POR_DEFECTO` (Task 1).
- Produces:
  - `etiqueta(seccion: Seccion): string`, que devuelve `` `contenido-${seccion}` ``.
  - `rutaBlob(seccion: Seccion): string`, que devuelve `` `contenido/${seccion}.json` ``.
  - `interpretarContenido<S extends Seccion>(seccion: S, json: unknown): Contenido[S] | null`.
  - `leerContenido<S extends Seccion>(seccion: S): Promise<Contenido[S]>`.

- [ ] **Step 1: Escribe las pruebas que fallan.** Usa `vi.mock('@vercel/blob')` (`head`), `vi.mock('next/cache')` (`unstable_cache` devuelve la función tal cual) y `vi.stubGlobal('fetch')`:
  - `sin token devuelve los valores por defecto y no llama a head`.
  - `si el blob no existe (BlobNotFoundError) devuelve los valores por defecto`.
  - `si el JSON no cumple el esquema devuelve los valores por defecto`.
  - `si el JSON es válido devuelve esos datos`. Además, se pide `fetch` a `` `${url}?v=${uploadedAt.getTime()}` `` con `cache: 'no-store'`.
  - `una falla de red hace que la función cacheada lance el error y leerContenido devuelva los valores por defecto` (Review Focus 2): la función que recibe `unstable_cache` rechaza, y `leerContenido` resuelve a `POR_DEFECTO`.
  - `interpretarContenido('deuda', POR_DEFECTO.avisos)` devuelve `null`.
- [ ] **Step 2:** Corre las pruebas. Esperado: FAIL.
- [ ] **Step 3:** Implementa la lectura:
  - `leerContenido`: si falta `process.env.BLOB_READ_WRITE_TOKEN`, devuelve `POR_DEFECTO[seccion]`.
  - Si no, llama a `unstable_cache(fn, ['contenido', seccion], { tags: [etiqueta(seccion)] })`. `fn` hace `head(rutaBlob(seccion))`. Si recibe `BlobNotFoundError`, devuelve `null` (este resultado sí se cachea). Si no, hace `fetch` con el parámetro `?v=` y devuelve `interpretarContenido(...)`. Cualquier otro error se relanza.
  - Por fuera, envuelve en `try/catch` y devuelve `resultado ?? POR_DEFECTO[seccion]`, con `console.error` si hubo un error.
- [ ] **Step 4:** Corre las pruebas. Esperado: PASS. Revisa tipos.
- [ ] **Step 5:** Commit con el mensaje `Lectura del contenido desde Vercel Blob con respaldo por defecto`.

### Task 3: Sesión del panel y pantalla de entrada

**Files:**
- Create:
  - `lib/admin/sesion.ts` (funciones puras)
  - `lib/admin/sesion-servidor.ts` (cookies y redirect)
  - `app/admin/layout.tsx` (metadata `robots: { index: false, follow: false }`)
  - `app/admin/entrar/page.tsx` y `app/admin/entrar/acciones.ts`
  - `app/admin/(panel)/layout.tsx` y `app/admin/(panel)/page.tsx` (por ahora, un título "Panel de contenido" y el botón "Salir")
- Test: `lib/admin/sesion.test.ts`

**Interfaces:**
- Produces:
  - `NOMBRE_COOKIE = 'va_admin'` y `DURACION_SESION_MS = 30 * 24 * 60 * 60 * 1000`.
  - `crearToken(ahoraMs: number, secreto: string): string`, con formato `${vence}.${firmaHmacSha256Hex}`.
  - `tokenValido(token: string | undefined, ahoraMs: number, secreto: string): boolean`.
  - `claveCorrecta(intento: string, clave: string | undefined): boolean`: compara con `timingSafeEqual` sobre los SHA-256, y es `false` si `clave` está vacía o no existe.
  - `panelConfigurado(): boolean`: `ADMIN_CLAVE` no vacía y `ADMIN_SECRETO.length >= 32`.
  - `haySesion(): boolean` y `exigirSesion(): void`, que hace `redirect('/admin/entrar')`.
  - Las acciones `entrar(estado, formData)` y `salir()`.

- [ ] **Step 1: Escribe las pruebas que fallan** (Review Focus 3):
  - `un token recién creado es válido`.
  - `un token vencido no es válido`: con `ahora + DURACION_SESION_MS + 1`.
  - `un token alterado no es válido`: cambia un carácter de la firma, y luego cambia el vencimiento.
  - `un token firmado con otro secreto no es válido`.
  - `basura no es válida`: `undefined`, `''`, `'abc'` y `'1.2.3'`.
  - `claveCorrecta`: `true` con la misma clave; `false` con otra, con `''` o con `undefined`.
- [ ] **Step 2:** Corre las pruebas. Esperado: FAIL.
- [ ] **Step 3:** Implementa `sesion.ts` con `node:crypto`. Después escribe `sesion-servidor.ts` y las páginas:
  - `entrar` tiene un solo campo `password` con la etiqueta "Clave" y el botón "Entrar".
  - Si `!panelConfigurado()`, muestra "El panel no está configurado todavía."
  - Con una clave incorrecta, espera 2 s y muestra "Clave incorrecta."
  - Si la clave es correcta, pone la cookie y hace `redirect('/admin')`.
  - El layout de `(panel)` llama a `exigirSesion()`.
  - Usa `useFormState` de `react-dom`, como corresponde a Next 14.
- [ ] **Step 4:** Corre las pruebas. Esperado: PASS. Revisa tipos y lint.
- [ ] **Step 5: Verificación manual.** Pon en `.env.local` valores de prueba para `ADMIN_CLAVE` y `ADMIN_SECRETO`, solo locales y sin commit. Con el servidor en el 3001:
  - `/admin` redirige a `/admin/entrar`.
  - Una clave incorrecta muestra el error después de unos 2 s.
  - La clave correcta lleva al panel, y la cookie `va_admin` es `HttpOnly`.
  - "Salir" vuelve a `/admin/entrar`.
- [ ] **Step 6:** Commit con el mensaje `Entrada al panel con clave y cookie firmada`.

### Task 4: Guardar contenido

**Files:**
- Create: `lib/contenido/guardar.ts`, `app/admin/(panel)/acciones.ts`
- Test: `lib/contenido/guardar.test.ts`

**Interfaces:**
- Consumes: `esquemas`, `SECCIONES`, `POR_DEFECTO` (Task 1); `etiqueta` y `rutaBlob` (Task 2); `haySesion` (Task 3).
- Produces:
  - `type ResultadoGuardar = { ok: true } | { ok: false; error: string }`.
  - `guardarContenido(seccion: string, datos: unknown): Promise<ResultadoGuardar>`.
  - `seccionesFaltantes(): Promise<Seccion[]>`.
  - Server Actions `guardarSeccion(seccion: Seccion, datos: unknown): Promise<ResultadoGuardar>` y `cargarDatosActuales(): Promise<ResultadoGuardar>`.

- [ ] **Step 1: Escribe las pruebas que fallan.** Usa mocks de `put` y `head` de `@vercel/blob` y de `revalidateTag` de `next/cache`:
  - `rechaza una sección inexistente sin escribir`: `guardarContenido('pagos', {})` devuelve `ok:false` y `put` no se llama (Review Focus 5).
  - `rechaza datos de otra sección`: `guardarContenido('deuda', POR_DEFECTO.contactos)` devuelve `ok:false` sin `put`.
  - `rechaza datos inválidos con un mensaje en español que nombra el campo`: con `primeraEtapa: -5`, `error` contiene `primeraEtapa`.
  - `sin token responde que el almacenamiento no está configurado`: `error` es `'El almacenamiento no está configurado.'`.
  - `con datos válidos escribe el contenido y un respaldo e invalida la etiqueta`:
    - El primer `put` va a `contenido/deuda.json` con `{ access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 }`.
    - El segundo va a una ruta que empieza con `respaldos/deuda/`, con `addRandomSuffix: true`.
    - `revalidateTag('contenido-deuda')`.
  - `si put falla devuelve ok:false con 'No se pudo guardar. Intenta de nuevo.'`.
  - `seccionesFaltantes` devuelve las secciones cuyo `head` lanza `BlobNotFoundError`.
- [ ] **Step 2:** Corre las pruebas. Esperado: FAIL.
- [ ] **Step 3:** Implementa `guardar.ts` y las acciones:
  - Las dos acciones empiezan con `if (!haySesion()) return { ok: false, error: 'Tu sesión venció. Vuelve a entrar.' }`.
  - `cargarDatosActuales` escribe `POR_DEFECTO[s]` solo para las secciones de `seccionesFaltantes()`. Nunca pisa una que ya existe.
- [ ] **Step 4:** Corre las pruebas. Esperado: PASS. Revisa tipos.
- [ ] **Step 5:** Commit con el mensaje `Guardar secciones en Blob con validación, respaldo e invalidación`.

### Task 5: Deuda, horarios y contactos leen el contenido

**Files:**
- Modify: `app/finanzas/page.tsx` (pasa a ser de servidor), `app/finanzas/components/deudas.tsx`, `app/horarios/page.tsx`, `app/horarios/components/horarios.tsx`, `app/contactos/page.tsx`, `app/contactos/components/listado.tsx`
- Create: `app/finanzas/finanzas-cliente.tsx` (el contenido actual de `page.tsx`), y lo mismo para horarios y contactos si su `page.tsx` es de cliente.

**Interfaces:**
- Consumes: `leerContenido` (Task 2) y los tipos `Deuda`, `Horarios` y `Contactos` (Task 1).
- Produces:
  - `Deudas({ deuda }: { deuda: Deuda })`.
  - `Horarios({ horarios }: { horarios: Horarios })`.
  - `Listado({ contactos }: { contactos: Contactos })`.

- [ ] **Step 1:** Con el servidor en el 3001, corre `node scripts/texto-visible.mjs comparar actual` (con `BASE_URL`). Esperado: sin diferencias; es la línea de base.
- [ ] **Step 2:** Mueve el cuerpo de cliente de cada `page.tsx` a su archivo `*-cliente.tsx`. Cada `page.tsx` queda como componente de servidor `async` que hace `await leerContenido(...)`, pasa los datos y exporta `revalidate = 3600`. Borra las constantes de datos de los componentes y lee de las props, con los nombres nuevos de campo de la Task 1. La fecha de la deuda sale de `deuda.fecha`.
- [ ] **Step 3:** Corre `comparar actual`. Esperado: "Sin diferencias de texto no permitidas." Si aparece un cambio, el dato por defecto o el render no coincide con hoy: corrígelo. No apruebes el cambio en el script.
- [ ] **Step 4:** Revisa tipos y lint, y corre las pruebas. Abre `/finanzas`, `/horarios` y `/contactos` a 390 px y comprueba que se ven igual que antes.
- [ ] **Step 5:** Commit con el mensaje `Deuda, horarios y contactos leen el contenido editable`.

### Task 6: Calendario con una sola fuente de eventos

**Files:**
- Create: `lib/contenido/calendario.ts`
- Modify: `app/calendario/page.tsx` (de servidor), `calendario_components/eventos.tsx`, `eventos_religiosos.tsx` y `calendario.tsx`
- Test: `lib/contenido/calendario.test.ts`

**Interfaces:**
- Consumes: `Eventos`, `EventoFijo` y `DiaSemana` (Task 1); `leerContenido` (Task 2).
- Produces:
  - `fechaLocal(iso: string): Date`, que devuelve `new Date(a, m - 1, d)`.
  - `diaSemanaDe(fecha: Date): DiaSemana`.
  - `etiquetaDia(dia: DiaSemana, excluirFeriados: boolean): string`, que devuelve `'Lunes'`, `'Miércoles'`, `'Jueves (Excluyendo feriados)'`, etc.
  - `COLORES_EVENTOS = ['#2E9BD6', '#1F9D6B', '#8B5CF6', '#EE6A12']` y `COLOR_FERIADO = '#EE6A12'`.
  - `eventosDelDia(fecha: Date, eventos: Eventos): { fijos: (EventoFijo & { color: string })[]; feriados: { titulo: string }[] }`. Los feriados del calendario grande son `feriados` más `religiosas`, con los títulos de las listas.

- [ ] **Step 1: Escribe las pruebas que fallan** con `POR_DEFECTO.eventos`:
  - El lunes 2026-02-09 devuelve el bombeo con el color `'#2E9BD6'`.
  - El jueves 2026-02-12 devuelve "Atención a propietarios en oficina".
  - El jueves 2026-04-02 (Jueves Santo) no incluye "Atención…" (`excluirFeriados`), pero sí incluye el feriado "Jueves Santo".
  - El 2026-01-01 incluye "Año Nuevo".
  - El 2026-05-31 incluye "Visitación de la virgen María".
  - `etiquetaDia('jueves', true) === 'Jueves (Excluyendo feriados)'` y `etiquetaDia('miercoles', false) === 'Miércoles'`.
- [ ] **Step 2:** Corre las pruebas. Esperado: FAIL.
- [ ] **Step 3:** Implementa `calendario.ts`. Pasa los tres componentes a props (las fechas viajan como texto ISO y se convierten con `fechaLocal` en el cliente). `calendario.tsx` deja de tener datos propios y de usar nombres de días en inglés. El ícono sigue la regla actual: si el título incluye "Bombeo", `Droplets`; si no, `ClipboardList`.
- [ ] **Step 4:** Corre las pruebas. Esperado: PASS. Después corre `comparar actual`; esperado: sin diferencias, porque las listas están plegadas en el HTML del servidor.
- [ ] **Step 5: Revisión manual a 390 px.**
  - Al abrir los feriados aparece Año Nuevo primero y el resto igual.
  - Las fechas religiosas se ven igual.
  - En el calendario grande, al tocar el 1 de enero, un lunes, un jueves normal y el Jueves Santo, aparecen los eventos de las pruebas.
- [ ] **Step 6:** Commit con el mensaje `Calendario con una sola fuente de eventos editable`.

### Task 7: Avisos editables en la portada

**Files:**
- Create: `lib/contenido/avisos.ts`, `components/avisos/aviso-editable.tsx`, `components/avisos/avisos-editables.tsx`
- Modify: `app/page.tsx` (quitar `'use client'`, hacerlo `async`, `revalidate = 3600`)
- Test: `lib/contenido/avisos.test.ts`

**Interfaces:**
- Consumes: `Aviso` (Task 1) y `leerContenido` (Task 2).
- Produces:
  - `hoyEnCaracas(ahora: Date): string`, en formato `YYYY-MM-DD` (con `Intl.DateTimeFormat('en-CA', { timeZone: 'America/Caracas' })`).
  - `avisosVigentes(avisos: Aviso[], hoy: string): Aviso[]`.
  - `parrafos(texto: string): string[]`.
  - `AvisosEditables({ avisos }: { avisos: Aviso[] })`.

- [ ] **Step 1: Escribe las pruebas que fallan:**
  - `hoyEnCaracas(new Date('2026-12-15T03:30:00Z')) === '2026-12-14'` (Review Focus 4).
  - `avisosVigentes`:
    - excluye los que tienen `visible: false`;
    - excluye los que tienen `mostrarHasta: '2026-12-13'` con `hoy = '2026-12-14'`;
    - incluye los de `mostrarHasta: '2026-12-14'`;
    - incluye los que no tienen `mostrarHasta`;
    - ordena por `creado` del más nuevo al más viejo.
  - `parrafos('a\n\nb\nc')` da `['a', 'b\nc']` e ignora los bloques vacíos.
- [ ] **Step 2:** Corre las pruebas. Esperado: FAIL.
- [ ] **Step 3:** Implementa las funciones y `AvisoEditable`:
  - Es un `<article>` con panel `rounded-[28px]`, regla izquierda gruesa según el tipo (`recordatorio`: `va-sol`; `sancion`: `va-senal`; `informativo`: `va-azul`), la fecha en `text-va-piedra`, el título en un `<h3>` Fraunces semibold y los párrafos con `whitespace-pre-line`.
  - Si el adjunto es un PDF, muestra un enlace `btnOutline` "Abrir documento" (`target="_blank" rel="noopener noreferrer"`).
  - Si es una foto, muestra un `<img loading="lazy" alt={titulo}>` redondeado.
  - En `app/page.tsx`, `<AvisosEditables avisos={avisosVigentes(await leerContenido('avisos'), hoyEnCaracas(new Date()))} />` va primero dentro de `#avisos`, antes de los avisos del código. Agrega `'use client'` a cualquier hijo que lo necesite al dejar de serlo la página.
- [ ] **Step 4:** Corre las pruebas y `comparar actual` (sin avisos editables no cambia nada visible). Revisa tipos y lint, y haz el build.
- [ ] **Step 5:** Commit con el mensaje `Avisos editables en la portada`.

### Task 8: Subida de adjuntos y fotos

**Files:**
- Create: `lib/admin/subida.ts`, `app/api/admin/subir/route.ts`
- Test: `lib/admin/subida.test.ts`

**Interfaces:**
- Consumes: `haySesion` (Task 3).
- Produces:
  - `TIPOS_PERMITIDOS = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']` y `TAMANO_MAXIMO = 10 * 1024 * 1024`.
  - `rutaDeSubidaValida(pathname: string): boolean`: solo `adjuntos/` o `fotos/`, sin `..` y con extensión `.pdf`, `.jpg`, `.jpeg`, `.png` o `.webp`.
  - `POST /api/admin/subir`, con `handleUpload` de `@vercel/blob/client`.

- [ ] **Step 1: Escribe las pruebas que fallan:**
  - `rutaDeSubidaValida` acepta `'adjuntos/acta.pdf'` y `'fotos/piscina.webp'`.
  - Rechaza `'contenido/deuda.json'`, `'adjuntos/../contenido/deuda.json'`, `'adjuntos/virus.exe'` y `'otra/foto.jpg'`.
- [ ] **Step 2:** Corre las pruebas. Esperado: FAIL.
- [ ] **Step 3:** Implementa la ruta:
  - `onBeforeGenerateToken` lanza un error si `!haySesion()` o si la ruta no es válida.
  - Si todo está bien, devuelve `{ allowedContentTypes: TIPOS_PERMITIDOS, maximumSizeInBytes: TAMANO_MAXIMO, addRandomSuffix: true }`.
  - `onUploadCompleted` no hace nada.
- [ ] **Step 4:** Corre las pruebas. Esperado: PASS. Revisa tipos.
- [ ] **Step 5:** Commit con el mensaje `Subida segura de adjuntos y fotos a Blob`.

### Task 9: Panel: inicio, piezas de formulario y editores de deuda, horarios y contactos

**Files:**
- Create:
  - `lib/admin/monto.ts`
  - `components/admin/formulario.tsx`, con:
    - `Campo` (etiqueta, campo de texto grande o área);
    - `ListaEditable<T>` (Agregar, Quitar, Subir y Bajar);
    - `BarraGuardar`: botón fijo abajo con los estados "Guardando…", "Guardado" o el error.
  - `components/admin/subir-archivo.tsx` (usa `upload` de `@vercel/blob/client` con `handleUploadUrl: '/api/admin/subir'`).
  - `app/admin/(panel)/deuda/page.tsx` y `editor.tsx`, y lo mismo para `horarios/` y `contactos/`.
- Modify: `app/admin/(panel)/page.tsx`
- Test: `lib/admin/monto.test.ts`

**Interfaces:**
- Consumes: `guardarSeccion`, `cargarDatosActuales` y `seccionesFaltantes` (Task 4); `leerContenido` (Task 2); los tipos de la Task 1; la ruta de subida (Task 8).
- Produces:
  - `leerMonto(texto: string): number | null`.
  - `Campo`, `ListaEditable` y `BarraGuardar`.
  - `SubirArchivo({ carpeta, onSubido }: { carpeta: 'adjuntos' | 'fotos'; onSubido: (a: { url: string; nombre: string; tipo: 'pdf' | 'foto' }) => void })`.

- [ ] **Step 1: Escribe las pruebas que fallan** (Review Focus 1). `leerMonto`:
  - `'42406.61'` → `42406.61`
  - `'42406,61'` → `42406.61`
  - `'42.406,61'` → `42406.61`
  - `'42,406.61'` → `42406.61`
  - `'1.234.567'` → `1234567`
  - `' 16445,95 '` → `16445.95`
  - `''`, `'abc'`, `'42,4,06'` y `'-5'` → `null`

  Regla: si hay coma y punto, el último que aparece es el decimal. Si solo hay comas, una coma es decimal y varias son inválidas. Si solo hay puntos, un punto es decimal y varios son de miles.
- [ ] **Step 2:** Corre las pruebas. Esperado: FAIL.
- [ ] **Step 3:** Implementa `leerMonto` y las piezas.
  - **Inicio del panel:** cinco tarjetas grandes (Deuda, Avisos, Eventos, Horarios y Contactos) que enlazan a su editor, y el botón "Salir". Si `seccionesFaltantes()` no está vacía y hay token, muestra el aviso "Todavía no cargaste los datos actuales" con el botón "Cargar datos actuales" (`cargarDatosActuales`).
  - **Cada página de editor:** es de servidor, lee la sección y pasa los datos iniciales al `editor.tsx` de cliente. El editor guarda todo el estado de la sección y al guardar llama a `guardarSeccion` con la sección completa.
  - **Deuda:** fecha (texto) y dos montos con `inputMode="decimal"` leídos con `leerMonto`. Muestra el total calculado en vivo, y si un monto es ilegible, el mensaje "Escribe el monto con números, por ejemplo 42406,61".
  - **Horarios:** áreas en una `ListaEditable`. Cada área tiene nombre, descripción, foto (vista previa, "Cambiar foto" con `SubirArchivo` en `fotos` o "Quitar foto"), una lista de filas día/horas y una lista de días cerrados.
  - **Contactos:** categorías y, dentro, contactos con nombre, listas de teléfonos, WhatsApp y correos, y notas.
  - Todo es de una columna, con campos de `text-base` como mínimo, `min-h-12`, sistema `va-*` y variantes `dark:`.
- [ ] **Step 4:** Corre las pruebas. Esperado: PASS. Revisa tipos y lint.
- [ ] **Step 5: Verificación manual a 390 px, sin token de Blob:**
  - Las tres páginas cargan con los datos actuales.
  - Agregar, quitar, subir y bajar funcionan.
  - Guardar muestra "El almacenamiento no está configurado."
  - Un monto "42.406,61" muestra el total correcto.
- [ ] **Step 6:** Commit con el mensaje `Panel: inicio y editores de deuda, horarios y contactos`.

### Task 10: Editores de eventos y avisos

**Files:**
- Create: `app/admin/(panel)/eventos/page.tsx` y `editor.tsx`, `app/admin/(panel)/avisos/page.tsx` y `editor.tsx`
- Test: `lib/contenido/avisos.test.ts` (extensión)

**Interfaces:**
- Consumes: las piezas de la Task 9, `avisosVigentes` y `hoyEnCaracas` (Task 7), y `DIAS_SEMANA` y `etiquetaDia` (Tasks 1 y 6).
- Produces:
  - `estadoAviso(aviso: Aviso, hoy: string): 'visible' | 'oculto' | 'vencido'`.
  - `avisoNuevo(ahora: Date): Aviso`: `id` con `crypto.randomUUID()`, `creado` con `ahora.toISOString()`, `tipo: 'informativo'`, `visible: true`, título y texto vacíos, y `fecha` con la de hoy en Caracas como `DD/MM/AAAA`.

- [ ] **Step 1: Escribe las pruebas que fallan:**
  - `estadoAviso` da `'oculto'` si `visible` es `false` (aunque esté vencido), `'vencido'` si `mostrarHasta < hoy` y `'visible'` en otro caso.
  - `avisoNuevo(new Date('2026-12-15T03:30:00Z')).fecha === '14/12/2026'`, y el aviso cumple su esquema una vez que tiene título y texto.
- [ ] **Step 2:** Corre las pruebas. Esperado: FAIL.
- [ ] **Step 3:** Implementa las funciones y los editores.
  - **Eventos:** tres listas.
    - Fijos: título, siete casillas de día (Lun a Dom), horario y la casilla "No aplica en feriados".
    - Feriados: `<input type="date">` y título.
    - Religiosas: fecha, título y nota.
  - **Avisos:** lista de tarjetas con una insignia de estado (Visible, Oculto o Vencido) y el botón "Nuevo aviso", que agrega uno al inicio.
    - Cada aviso tiene título, fecha (texto), tipo (Recordatorio, Sanción o Informativo), texto (área grande), adjunto (`SubirArchivo` en `adjuntos`, vista del nombre y "Quitar adjunto"), "Mostrar hasta" (fecha opcional), la casilla "Visible" y "Borrar aviso", que pide confirmación.
    - "Ver cómo se ve" muestra la vista previa con `AvisoEditable`.
- [ ] **Step 4:** Corre las pruebas. Esperado: PASS. Revisa tipos y lint.
- [ ] **Step 5: Verificación manual a 390 px:** crear, editar, ocultar y borrar avisos en la pantalla; la vista previa; las casillas de días. Guardar sin token muestra el mensaje de almacenamiento.
- [ ] **Step 6:** Commit con el mensaje `Editores de eventos y avisos`.

### Task 11: Verificación final y documentación

**Files:**
- Modify: `CLAUDE.md` (la sección "Content is hardcoded" pasa a describir el contenido editable, `lib/contenido/`, el panel `/admin`, las variables y los valores por defecto)

- [ ] **Step 1:** Ejecuta, con el servidor apagado:
  - las pruebas, la revisión de tipos y el lint;
  - el build: esperado, las páginas generadas sin errores, con `/admin` dinámica;
  - `comparar actual` con el servidor de nuevo encendido: sin diferencias.
- [ ] **Step 2:** Actualiza `CLAUDE.md`. Commit con el mensaje `Documentar la edición de contenido`.
- [ ] **Step 3:** Revisión de la rama completa (revisor final) y corrección de lo importante.
- [ ] **Step 4: Después de que el propietario configure Vercel.** Esto solo es posible con su ayuda:
  - crear el almacén Blob y conectarlo;
  - agregar `ADMIN_CLAVE` y `ADMIN_SECRETO`.

  Luego, en el despliegue de vista previa de la rama:
  - entrar;
  - "Cargar datos actuales";
  - cambiar la fecha de la deuda y volverla a su valor;
  - crear un aviso de prueba con un PDF, verlo en la portada y borrarlo;
  - comprobar que el sitio público refleja cada cambio en alrededor de un minuto.
