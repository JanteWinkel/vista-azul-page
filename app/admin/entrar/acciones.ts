'use server'

import { redirect } from 'next/navigation'
import { claveCorrecta, panelConfigurado } from '@/lib/admin/sesion'
import { cerrarSesion, iniciarSesion } from '@/lib/admin/sesion-servidor'

export type EstadoEntrar = { error: string | null }

const ESPERA_TRAS_ERROR_MS = 2000

export async function entrar(_estado: EstadoEntrar, formData: FormData): Promise<EstadoEntrar> {
    if (!panelConfigurado()) return { error: 'El panel no está configurado todavía.' }
    const intento = String(formData.get('clave') ?? '')
    if (!claveCorrecta(intento, process.env.ADMIN_CLAVE)) {
        await new Promise((resolver) => setTimeout(resolver, ESPERA_TRAS_ERROR_MS))
        return { error: 'Clave incorrecta.' }
    }
    iniciarSesion()
    redirect('/admin')
}

export async function salir(): Promise<void> {
    cerrarSesion()
    redirect('/admin/entrar')
}
