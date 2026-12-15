import { BlobNotFoundError, head } from '@vercel/blob'
import { unstable_cache } from 'next/cache'
import { PHASE_PRODUCTION_BUILD } from 'next/constants'
import { isDynamicServerError } from 'next/dist/client/components/hooks-server-context'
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

type Descarga<S extends Seccion> = { estado: 'no-existe' } | { estado: 'invalido' } | { estado: 'ok'; datos: Contenido[S] }

/** Baja el JSON de una sección desde Blob. Lanza si Blob o la red fallan. */
async function descargar<S extends Seccion>(seccion: S): Promise<Descarga<S>> {
    let datos
    try {
        datos = await head(rutaBlob(seccion))
    } catch (error) {
        if (error instanceof BlobNotFoundError) return { estado: 'no-existe' }
        throw error
    }
    // El parámetro v evita que el CDN de Blob entregue una versión anterior del archivo. Sin opción
    // `cache`: dentro de unstable_cache Next ya no guarda este fetch, y `no-store` haría fallar la
    // generación estática (DynamicServerError).
    const respuesta = await fetch(`${datos.url}?v=${datos.uploadedAt.getTime()}`)
    if (!respuesta.ok) throw new Error(`Blob respondió ${respuesta.status} al leer ${seccion}`)
    const valido = interpretarContenido(seccion, await respuesta.json())
    return valido === null ? { estado: 'invalido' } : { estado: 'ok', datos: valido }
}

/**
 * Lee una sección para el sitio público. Sin Blob configurado, si la sección nunca se guardó o si el
 * archivo no es válido, devuelve los valores por defecto. Si Blob o la red fallan, relanza el error para
 * que Next siga sirviendo la última página buena; solo durante el build usa los valores por defecto,
 * para que el deploy no se caiga. La caché se invalida al guardar y además expira a los 5 minutos.
 */
export async function leerContenido<S extends Seccion>(seccion: S): Promise<Contenido[S]> {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return POR_DEFECTO[seccion]

    const leerDeBlob = unstable_cache(
        async (): Promise<Contenido[S] | null> => {
            const descarga = await descargar(seccion)
            return descarga.estado === 'ok' ? descarga.datos : null
        },
        ['contenido', seccion],
        { tags: [etiqueta(seccion)], revalidate: 300 },
    )

    try {
        return (await leerDeBlob()) ?? POR_DEFECTO[seccion]
    } catch (error) {
        if (isDynamicServerError(error) || process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error
        console.error(`[contenido] no se pudo leer ${seccion} durante el build; se usan los valores por defecto:`, error)
        return POR_DEFECTO[seccion]
    }
}

/**
 * Lee una sección para el panel, sin caché. Si Blob falla o el archivo no es válido lanza, en vez de
 * devolver los valores por defecto: así un guardado nunca reemplaza datos que no se pudieron leer.
 */
export async function leerContenidoEstricto<S extends Seccion>(seccion: S): Promise<Contenido[S]> {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return POR_DEFECTO[seccion]
    const descarga = await descargar(seccion)
    if (descarga.estado === 'invalido') throw new Error(`El archivo de ${seccion} no cumple su esquema.`)
    return descarga.estado === 'ok' ? descarga.datos : POR_DEFECTO[seccion]
}
