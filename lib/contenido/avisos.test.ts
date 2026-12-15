import { describe, expect, it } from 'vitest'
import { esquemas, type Aviso } from './esquemas'
import { avisoNuevo, avisosVigentes, estadoAviso, hoyEnCaracas, parrafos } from './avisos'

const aviso = (cambios: Partial<Aviso>): Aviso => ({
    id: 'a',
    creado: '2026-12-01T12:00:00.000Z',
    titulo: 'Aviso',
    fecha: '01/12/2026',
    tipo: 'informativo',
    texto: 'Texto',
    visible: true,
    ...cambios,
})

describe('hoyEnCaracas', () => {
    it('usa la fecha de Venezuela aunque en UTC ya sea el día siguiente', () => {
        expect(hoyEnCaracas(new Date('2026-12-15T03:30:00Z'))).toBe('2026-12-14')
        expect(hoyEnCaracas(new Date('2026-12-15T04:30:00Z'))).toBe('2026-12-15')
    })
})

describe('avisosVigentes', () => {
    const hoy = '2026-12-14'

    it('excluye los avisos ocultos', () => {
        expect(avisosVigentes([aviso({ id: 'oculto', visible: false })], hoy)).toEqual([])
    })

    it('excluye los vencidos e incluye los que vencen hoy o no vencen', () => {
        const lista = [
            aviso({ id: 'ayer', mostrarHasta: '2026-12-13' }),
            aviso({ id: 'hoy', mostrarHasta: '2026-12-14' }),
            aviso({ id: 'sin-fecha' }),
        ]
        expect(avisosVigentes(lista, hoy).map((a) => a.id).sort()).toEqual(['hoy', 'sin-fecha'])
    })

    it('ordena del más nuevo al más viejo', () => {
        const lista = [
            aviso({ id: 'viejo', creado: '2026-11-01T12:00:00.000Z' }),
            aviso({ id: 'nuevo', creado: '2026-12-10T12:00:00.000Z' }),
            aviso({ id: 'medio', creado: '2026-11-20T12:00:00.000Z' }),
        ]
        expect(avisosVigentes(lista, hoy).map((a) => a.id)).toEqual(['nuevo', 'medio', 'viejo'])
    })
})

describe('parrafos', () => {
    it('separa por línea en blanco, conserva saltos simples e ignora bloques vacíos', () => {
        expect(parrafos('a\n\nb\nc')).toEqual(['a', 'b\nc'])
        expect(parrafos('\n\n uno \n\n\n\n dos \n')).toEqual(['uno', 'dos'])
        expect(parrafos('a\r\n\r\nb')).toEqual(['a', 'b'])
    })
})

describe('estadoAviso', () => {
    const hoy = '2026-12-14'
    it('oculto gana aunque esté vencido', () => {
        expect(estadoAviso(aviso({ visible: false, mostrarHasta: '2026-12-01' }), hoy)).toBe('oculto')
    })
    it('vencido cuando mostrarHasta ya pasó', () => {
        expect(estadoAviso(aviso({ mostrarHasta: '2026-12-13' }), hoy)).toBe('vencido')
    })
    it('visible si vence hoy o no vence', () => {
        expect(estadoAviso(aviso({ mostrarHasta: '2026-12-14' }), hoy)).toBe('visible')
        expect(estadoAviso(aviso({}), hoy)).toBe('visible')
    })
})

describe('avisoNuevo', () => {
    it('usa la fecha de hoy en Venezuela y queda válido al completar título y texto', () => {
        const nuevo = avisoNuevo(new Date('2026-12-15T03:30:00Z'))
        expect(nuevo).toMatchObject({ fecha: '14/12/2026', tipo: 'informativo', visible: true, titulo: '', texto: '', creado: '2026-12-15T03:30:00.000Z' })
        expect(nuevo.id).toMatch(/^[0-9a-f-]{36}$/)
        expect(avisoNuevo(new Date()).id).not.toBe(nuevo.id)
        expect(esquemas.avisos.safeParse([{ ...nuevo, titulo: 'Corte de agua', texto: 'Mañana de 8 a 12.' }]).success).toBe(true)
    })
})
