# Edición de contenido desde el teléfono: diseño

Fecha: 2026-12-14. Estado: borrador para revisión del propietario.

## Intención

Hoy cada dato del sitio (deuda, avisos, eventos, horarios, contactos) vive dentro del código. Cambiar un monto o publicar un aviso obliga a editar un `.tsx`, hacer commit y esperar el despliegue. El propietario quiere cambiar esa información él mismo desde el teléfono, de forma sencilla, sin tocar código ni publicar.

Éxito: abre `/admin` en el teléfono, entra con su clave, cambia la deuda o publica un aviso, guarda, y en alrededor de un minuto el sitio público lo muestra. Sin commit, sin despliegue.

## Metas

- Editar desde el teléfono cinco secciones: **deuda general**, **avisos**, **eventos del calendario** (eventos fijos, feriados, fechas religiosas), **horarios** y **contactos**.
- Publicar avisos nuevos con un **formato fijo**, con un PDF o una foto adjunta opcional.
- El diseño público no cambia: los datos salen de otro lugar, pero se ven igual.

## No metas

- Avisos con diseño libre. Los especiales, como el de la recaudación del pozo, se siguen haciendo en el código y conviven con los editables.
- Cuentas por persona, roles o permisos distintos: una sola clave compartida.
- Editar finanzas fuera de la deuda (cuentas bancarias, pago en Bs), normativas, informes o textos de las páginas. Pueden venir después.
- Historial visible o "deshacer" en el panel.
- Estados de cuenta: siguen en Cuota Clara.

## Anti metas (sería un fracaso aunque funcione)

- Que el sitio público se rompa o quede en blanco si el almacenamiento falla o un dato viene mal.
- Que alguien sin la clave pueda cambiar el sitio.
- Que al migrar cambie cualquier dato visible: montos, teléfonos, fechas u horarios.
- Que el panel sea incómodo en el teléfono: campos chicos, tablas anchas o cosas que solo funcionan con mouse.

## Restricciones

- Next.js 14 App Router, desplegado en Vercel (plan Hobby). La mayoría de las páginas son `'use client'`.
- La base Supabase del proyecto ya no existe (el dominio no resuelve) y las claves de Clerk son de prueba. No se usan.
- Reglas de `CLAUDE.md`: textos y nombres en español, sistema visual `va-*`, variante `dark:` en todo lo que tenga color, y nunca cambiar la información mostrada al reestilizar.
- La comprobación `scripts/texto-visible.mjs` debe dar "sin diferencias" después de la migración.
- Lo que configura el propietario: crear el almacén Blob en Vercel y conectarlo al proyecto (eso crea `BLOB_READ_WRITE_TOKEN`), y agregar las variables `ADMIN_CLAVE` y `ADMIN_SECRETO`.

## Enfoques considerados

1. **Vercel Blob + clave de acceso (elegido).** Los datos son archivos JSON, y los adjuntos son archivos en el almacenamiento Blob del mismo proyecto de Vercel. El panel `/admin` se protege con una clave en una variable de entorno. No se pausa por inactividad y no requiere cuentas nuevas. Contra: una sola clave para todos.
2. **Supabase nuevo + Clerk en producción.** Base de datos real y cuentas por persona. Contra: hay que crear el proyecto y configurar Clerk con el dominio, y el plan gratis de Supabase pausa y luego borra proyectos inactivos, que es lo que le pasó al anterior.
3. **Google Sheets.** Lo más rápido de montar. Contra: frágil, porque una columna movida o un formato distinto rompe la página, y no hay validación. Descartado.

El propietario eligió el 1. Edge Config de Vercel se descartó porque su límite en Hobby es demasiado chico para contactos, eventos y avisos.

## Diseño

### Almacenamiento

- Un JSON por sección en Blob: `contenido/deuda.json`, `contenido/avisos.json`, `contenido/eventos.json`, `contenido/horarios.json`, `contenido/contactos.json`.
- Adjuntos de avisos en `adjuntos/` (PDF, JPG, PNG o WebP, hasta 10 MB).
- Cada guardado escribe también una copia con fecha en `respaldos/<seccion>/<fecha-hora>.json`, para poder recuperar un error a mano.
- Todo en Blob es público: son datos que el sitio ya publica. Los respaldos usan nombres difíciles de adivinar.
- **Valores por defecto:** los datos actuales del código se mueven a `lib/contenido/por-defecto.ts`. Si una sección no existe todavía en Blob o no se puede leer, el sitio usa esos valores. Así el sitio funciona igual en local sin token, en el primer despliegue o si Blob falla.

### Forma de los datos

- **Deuda:** `fecha` (texto, por ejemplo "10/07/2026"), `primeraEtapa` (número) y `segundaEtapa` (número). El total y los porcentajes se calculan, como hoy.
- **Aviso:** `id`, `titulo`, `fecha` (texto visible), `tipo` (`recordatorio` con regla naranja `va-sol`, `sancion` con regla roja `va-senal`, `informativo` con regla azul `va-azul`), `texto` (párrafos separados por línea en blanco), `adjunto` opcional (`url`, `nombre`, `tipo`: `pdf` o `foto`), `mostrarHasta` opcional (fecha) y `visible` (sí o no).
- **Eventos:** `fijos[]` (`titulo`, `dias[]`, `horario`), `feriados[]` (`fecha` ISO y `titulo`), `religiosas[]` (`fecha` ISO, `titulo` y `nota`). Hoy `nota` se llama `emoji` en el código y guarda el texto del rosario y la hora. Los eventos fijos y los feriados alimentan tanto la lista como el calendario grande, que hoy los tiene duplicados.
- **Horarios:** `areas[]` (`area`, `descripcion`, `foto` opcional (se conserva la actual o se sube otra desde el teléfono), `horarios[]` de `{ dia, horas }` y `cerrado[]`).
- **Contactos:** `categorias[]` (`categoria`, `contactos[]` con `nombre`, `telefonos[]`, `whatsapp[]`, `correos[]` y `notas`).

Toda lectura pasa por un validador por sección. Si el JSON no cumple la forma, se usan los valores por defecto de esa sección y se registra el error en el servidor. Nunca se muestra una página rota.

### Lectura en el sitio público

- Las páginas leen los datos en el servidor (un componente de servidor que envuelve al cliente actual y le pasa los datos por props). Las piezas visuales actuales se mantienen.
- La lectura se cachea con una etiqueta por sección. Al guardar, el panel invalida esa etiqueta, y el sitio muestra el cambio en alrededor de un minuto, incluida la caché del CDN de Blob.
- **Avisos en la portada:** dentro de `#avisos`, primero los avisos editables visibles y vigentes (ocultos si `mostrarHasta` ya pasó), del más nuevo al más viejo, y después los avisos especiales del código. El estilo es el de los avisos actuales: panel `rounded-[28px]`, regla de color a la izquierda según el tipo, título en Fraunces y botón "Abrir documento" o la foto si hay adjunto.

### Panel `/admin`

- **Entrada:** pantalla con un solo campo de clave. Si coincide con `ADMIN_CLAVE`, se crea una cookie `httpOnly`, `secure` y `sameSite=lax`, firmada con `ADMIN_SECRETO`, que dura 30 días. Después de cada intento fallido hay una espera de 2 segundos. `/admin` lleva `noindex` y no aparece en el menú.
- **Inicio del panel:** cinco tarjetas grandes, una por sección, y un botón "Salir".
- **Formularios pensados para el teléfono:** una columna, campos grandes, teclado numérico en los montos, botones "Agregar" y "Quitar" en las listas, y botones para subir o bajar en vez de arrastrar. Un botón "Guardar" fijo abajo, y confirmación de "Guardado" o el error en palabras claras.
- **Avisos:** lista con estado (visible, oculto o vencido), y crear, editar, ocultar o borrar. El adjunto se sube desde el teléfono (cámara o archivos), directo del navegador a Blob con un token de subida, para no chocar con el límite de tamaño de los Server Actions.
- **Seguridad en el servidor:** cada acción de guardar o subir verifica la cookie y valida los datos antes de escribir. Nada se confía al navegador.
- El panel usa el sistema visual `va-*` y funciona en modo claro y oscuro.

### Migración

1. Mover las constantes actuales a `por-defecto.ts` sin cambiar ningún valor.
2. Hacer que las páginas lean por la capa de contenido.
3. Comprobar con `texto-visible.mjs` que no cambió nada visible.
4. Al configurar Blob, un botón del panel ("Cargar datos actuales") escribe los valores por defecto en Blob la primera vez.

## Decisiones que tomé yo (revisar)

- Un JSON por sección y no uno solo, para que guardar avisos no pueda pisar los contactos.
- Valores por defecto en el código como red de seguridad.
- Copia de respaldo en cada guardado, sin interfaz para restaurar.
- `mostrarHasta` opcional para que los avisos venzan solos.
- Los avisos editables van antes que los especiales en la portada.
- Sesión de 30 días en el teléfono.
- Adjuntos de hasta 10 MB: PDF, JPG, PNG o WebP.

## Lo que queda al constructor

- Organización de archivos y nombres internos, librería de validación (o validación a mano), mecanismo exacto de caché e invalidación con Blob, y el detalle visual de cada formulario dentro del sistema `va-*`.
- Cómo probar las acciones del servidor y la validación (no hay suite de pruebas en el repo).
