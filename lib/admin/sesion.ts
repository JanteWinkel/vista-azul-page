import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export const NOMBRE_COOKIE = 'va_admin'
export const DURACION_SESION_MS = 30 * 24 * 60 * 60 * 1000

const firmar = (vence: string, secreto: string) => createHmac('sha256', secreto).update(vence).digest('hex')

/** Crea el valor de la cookie de sesión: `<vence>.<firma>`. */
export function crearToken(ahoraMs: number, secreto: string): string {
    const vence = String(ahoraMs + DURACION_SESION_MS)
    return `${vence}.${firmar(vence, secreto)}`
}

/** Comprueba la firma y que la sesión no haya vencido. */
export function tokenValido(token: string | undefined, ahoraMs: number, secreto: string): boolean {
    if (!token || !secreto) return false
    const partes = token.split('.')
    if (partes.length !== 2) return false
    const [vence, firma] = partes
    if (!/^\d+$/.test(vence) || !/^[0-9a-f]{64}$/.test(firma)) return false
    const esperada = Buffer.from(firmar(vence, secreto), 'hex')
    if (!timingSafeEqual(esperada, Buffer.from(firma, 'hex'))) return false
    return Number(vence) > ahoraMs
}

const resumen = (texto: string) => createHash('sha256').update(texto).digest()

/** Compara la clave escrita con la configurada sin filtrar información por el tiempo de respuesta. */
export function claveCorrecta(intento: string, clave: string | undefined): boolean {
    if (!clave) return false
    return timingSafeEqual(resumen(intento), resumen(clave))
}

/** El panel funciona solo si hay clave y un secreto de al menos 32 caracteres. */
export function panelConfigurado(): boolean {
    return Boolean(process.env.ADMIN_CLAVE) && (process.env.ADMIN_SECRETO ?? '').length >= 32
}
