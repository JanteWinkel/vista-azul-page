import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { crearToken, DURACION_SESION_MS, NOMBRE_COOKIE, panelConfigurado, tokenValido } from './sesion'

/** Hay una sesión válida del panel en esta petición. */
export function haySesion(): boolean {
    if (!panelConfigurado()) return false
    return tokenValido(cookies().get(NOMBRE_COOKIE)?.value, Date.now(), process.env.ADMIN_SECRETO as string)
}

/** Lleva a la pantalla de entrada si no hay sesión. */
export function exigirSesion(): void {
    if (!haySesion()) redirect('/admin/entrar')
}

export function iniciarSesion(): void {
    cookies().set(NOMBRE_COOKIE, crearToken(Date.now(), process.env.ADMIN_SECRETO as string), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: DURACION_SESION_MS / 1000,
    })
}

export function cerrarSesion(): void {
    cookies().delete(NOMBRE_COOKIE)
}
