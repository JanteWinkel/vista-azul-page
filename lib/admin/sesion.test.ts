import { describe, expect, it } from 'vitest'
import { claveCorrecta, crearToken, DURACION_SESION_MS, tokenValido } from './sesion'

const SECRETO = 'un-secreto-de-prueba-con-mas-de-32-caracteres'
const AHORA = Date.UTC(2026, 11, 14, 15, 0, 0)

describe('token de sesión', () => {
    it('un token recién creado es válido', () => {
        expect(tokenValido(crearToken(AHORA, SECRETO), AHORA, SECRETO)).toBe(true)
    })

    it('un token vencido no es válido', () => {
        const token = crearToken(AHORA, SECRETO)
        expect(tokenValido(token, AHORA + DURACION_SESION_MS - 1, SECRETO)).toBe(true)
        expect(tokenValido(token, AHORA + DURACION_SESION_MS + 1, SECRETO)).toBe(false)
    })

    it('un token alterado no es válido', () => {
        const token = crearToken(AHORA, SECRETO)
        const [vence, firma] = token.split('.')
        const otraFirma = firma.slice(0, -1) + (firma.endsWith('a') ? 'b' : 'a')
        expect(tokenValido(`${vence}.${otraFirma}`, AHORA, SECRETO)).toBe(false)
        expect(tokenValido(`${Number(vence) + 1000}.${firma}`, AHORA, SECRETO)).toBe(false)
    })

    it('un token firmado con otro secreto no es válido', () => {
        const token = crearToken(AHORA, 'otro-secreto-anterior-que-ya-se-cambio-123')
        expect(tokenValido(token, AHORA, SECRETO)).toBe(false)
    })

    it('basura no es válida', () => {
        for (const basura of [undefined, '', 'abc', '1.2.3', '.', 'x.y']) {
            expect(tokenValido(basura, AHORA, SECRETO)).toBe(false)
        }
    })
})

describe('claveCorrecta', () => {
    it('acepta solo la clave configurada', () => {
        expect(claveCorrecta('girasol-2026', 'girasol-2026')).toBe(true)
        expect(claveCorrecta('girasol-2025', 'girasol-2026')).toBe(false)
        expect(claveCorrecta('', 'girasol-2026')).toBe(false)
    })

    it('si la clave no está configurada nadie entra', () => {
        expect(claveCorrecta('', '')).toBe(false)
        expect(claveCorrecta('', undefined)).toBe(false)
        expect(claveCorrecta('algo', undefined)).toBe(false)
    })
})
