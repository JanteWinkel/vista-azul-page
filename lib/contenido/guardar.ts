import { BlobNotFoundError, head, put } from '@vercel/blob'
import type { ZodIssue } from 'zod'
import { revalidateTag } from 'next/cache'
import { esquemas, SECCIONES, type Seccion } from './esquemas'
import { etiqueta, rutaBlob } from './leer'

export type ResultadoGuardar = { ok: true } | { ok: false; error: string }

const esSeccion = (valor: string): valor is Seccion => (SECCIONES as readonly string[]).includes(valor)

/** Ruta del campo para una persona: las posiciones de las listas se cuentan desde 1. */
const campoLegible = (ruta: (string | number)[]) =>
    ruta.reduce<string[]>((partes, paso) => {
        if (typeof paso === 'number') {
            // La única lista de primer nivel es la de avisos.
            if (partes.length) partes[partes.length - 1] += ` ${paso + 1}`
            else partes.push(`aviso ${paso + 1}`)
        } else partes.push(paso)
        return partes
    }, []).join(' › ')

/** Explica en español qué está mal en un campo. */
function explicar(problema: ZodIssue): string {
    switch (problema.code) {
        case 'too_small':
            return problema.type === 'number' ? 'no puede ser negativo.' : problema.type === 'array' ? 'necesita al menos un elemento.' : 'no puede quedar vacío.'
        case 'too_big':
            return problema.type === 'array' ? 'tiene demasiados elementos.' : 'es demasiado largo.'
        case 'invalid_type':
            return problema.received === 'undefined' ? 'falta completarlo.' : 'tiene un formato inválido.'
        case 'invalid_enum_value':
            return 'tiene un valor no permitido.'
        case 'invalid_string':
            return problema.validation === 'regex' || problema.validation === 'datetime' ? `${problema.message}.`.replace(/\.\.$/, '.') : 'tiene un formato inválido.'
        default:
            return problema.message.endsWith('.') ? problema.message : `${problema.message}.`
    }
}

/** Valida y guarda una sección en Blob, deja una copia de respaldo e invalida la caché de esa sección. */
export async function guardarContenido(seccion: string, datos: unknown): Promise<ResultadoGuardar> {
    if (!esSeccion(seccion)) return { ok: false, error: 'Sección desconocida.' }

    const resultado = esquemas[seccion].safeParse(datos)
    if (!resultado.success) {
        const problema = resultado.error.issues[0]
        return { ok: false, error: `Revisa «${campoLegible(problema.path) || seccion}»: ${explicar(problema)}` }
    }

    if (!process.env.BLOB_READ_WRITE_TOKEN) return { ok: false, error: 'El almacenamiento no está configurado.' }

    const json = JSON.stringify(resultado.data, null, 2)
    try {
        await put(rutaBlob(seccion), json, {
            access: 'public',
            addRandomSuffix: false,
            allowOverwrite: true,
            contentType: 'application/json',
            cacheControlMaxAge: 60,
        })
        const momento = new Date().toISOString().replace(/[:.]/g, '-')
        await put(`respaldos/${seccion}/${momento}.json`, json, {
            access: 'public',
            addRandomSuffix: true,
            contentType: 'application/json',
        })
    } catch (error) {
        console.error(`[contenido] no se pudo guardar ${seccion}:`, error)
        return { ok: false, error: 'No se pudo guardar. Intenta de nuevo.' }
    }

    revalidateTag(etiqueta(seccion))
    return { ok: true }
}

/** Secciones que todavía no se guardaron nunca en Blob. */
export async function seccionesFaltantes(): Promise<Seccion[]> {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return []
    const faltantes: Seccion[] = []
    for (const seccion of SECCIONES) {
        try {
            await head(rutaBlob(seccion))
        } catch (error) {
            if (error instanceof BlobNotFoundError) faltantes.push(seccion)
            else console.error(`[contenido] no se pudo consultar ${seccion}:`, error)
        }
    }
    return faltantes
}
