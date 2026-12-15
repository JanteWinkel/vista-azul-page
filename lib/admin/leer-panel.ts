import { leerContenidoEstricto } from '@/lib/contenido/leer'
import type { Contenido, Seccion } from '@/lib/contenido/esquemas'

export type LecturaPanel<S extends Seccion> = { ok: true; datos: Contenido[S] } | { ok: false }

/** Lee una sección para editarla. Si falla, el panel muestra un error en vez de un formulario vacío. */
export async function leerParaPanel<S extends Seccion>(seccion: S): Promise<LecturaPanel<S>> {
    try {
        return { ok: true, datos: await leerContenidoEstricto(seccion) }
    } catch (error) {
        console.error(`[panel] no se pudo leer ${seccion}:`, error)
        return { ok: false }
    }
}
