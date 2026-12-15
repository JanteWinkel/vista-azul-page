'use server'

import { guardarContenido, seccionesFaltantes, type ResultadoGuardar } from '@/lib/contenido/guardar'
import type { Seccion } from '@/lib/contenido/esquemas'
import { POR_DEFECTO } from '@/lib/contenido/por-defecto'
import { haySesion } from '@/lib/admin/sesion-servidor'

const SESION_VENCIDA: ResultadoGuardar = { ok: false, error: 'Tu sesión venció. Vuelve a entrar.' }

/** Guarda una sección completa desde un editor del panel. */
export async function guardarSeccion(seccion: Seccion, datos: unknown): Promise<ResultadoGuardar> {
    if (!haySesion()) return SESION_VENCIDA
    return guardarContenido(seccion, datos)
}

/** Escribe en Blob los datos actuales de las secciones que todavía no existen. Nunca pisa una que ya existe. */
export async function cargarDatosActuales(): Promise<ResultadoGuardar> {
    if (!haySesion()) return SESION_VENCIDA
    for (const seccion of await seccionesFaltantes()) {
        const resultado = await guardarContenido(seccion, POR_DEFECTO[seccion])
        if (!resultado.ok) return resultado
    }
    return { ok: true }
}
