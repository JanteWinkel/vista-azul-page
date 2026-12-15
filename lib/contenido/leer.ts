import { BlobNotFoundError, head } from '@vercel/blob'
import { unstable_cache } from 'next/cache'
import { esquemas, type Contenido, type Seccion } from './esquemas'
import { POR_DEFECTO } from './por-defecto'

/** Etiqueta de caché de una sección: guardarla la invalida. */
export const etiqueta = (seccion: Seccion) => `contenido-${seccion}`

/** Ruta del JSON de una sección en Vercel Blob. */
export const rutaBlob = (seccion: Seccion) => `contenido/${seccion}.json`

/** Valida un JSON leído de Blob. Devuelve null si no cumple el esquema de la sección. */
export function interpretarContenido<S extends Seccion>(seccion: S, json: unknown): Contenido[S] | null {
    const resultado = esquemas[seccion].safeParse(json)
    if (resultado.success) return resultado.data
    console.error(`[contenido] ${seccion} no cumple su esquema:`, resultado.error.issues[0])
    return null
}

/**
 * Lee una sección. Si Blob no está configurado, la sección todavía no existe o el dato no es válido,
 * devuelve los valores por defecto. Las fallas de red o de Blob se relanzan dentro de la función
 * cacheada para que no queden guardadas en la caché; solo este render usa los valores por defecto.
 */
export async function leerContenido<S extends Seccion>(seccion: S): Promise<Contenido[S]> {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return POR_DEFECTO[seccion]

    const leerDeBlob = unstable_cache(
        async (): Promise<Contenido[S] | null> => {
            let datos
            try {
                datos = await head(rutaBlob(seccion))
            } catch (error) {
                if (error instanceof BlobNotFoundError) return null
                throw error
            }
            // El parámetro v evita que el CDN de Blob entregue una versión anterior del archivo.
            const respuesta = await fetch(`${datos.url}?v=${datos.uploadedAt.getTime()}`, { cache: 'no-store' })
            if (!respuesta.ok) throw new Error(`Blob respondió ${respuesta.status} al leer ${seccion}`)
            return interpretarContenido(seccion, await respuesta.json())
        },
        ['contenido', seccion],
        { tags: [etiqueta(seccion)] },
    )

    try {
        return (await leerDeBlob()) ?? POR_DEFECTO[seccion]
    } catch (error) {
        console.error(`[contenido] no se pudo leer ${seccion}; se usan los valores por defecto:`, error)
        return POR_DEFECTO[seccion]
    }
}
