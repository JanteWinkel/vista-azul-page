import { describe, expect, it } from 'vitest'
import { esquemas, SECCIONES } from './esquemas'
import { POR_DEFECTO } from './por-defecto'

const avisoValido = {
    id: 'a1',
    creado: '2026-12-14T15:00:00.000Z',
    titulo: 'Corte de agua',
    fecha: '14/12/2026',
    tipo: 'informativo',
    texto: 'Mañana no habrá bombeo.',
    visible: true,
}

describe('esquemas del contenido', () => {
    it('cada sección por defecto cumple su esquema', () => {
        for (const s of SECCIONES) {
            const r = esquemas[s].safeParse(POR_DEFECTO[s])
            expect(r.success, `${s}: ${r.success ? '' : JSON.stringify(r.error.issues[0])}`).toBe(true)
        }
    })

    it('deuda rechaza montos negativos o no finitos', () => {
        expect(esquemas.deuda.safeParse({ fecha: '10/07/2026', primeraEtapa: -1, segundaEtapa: 0 }).success).toBe(false)
        expect(esquemas.deuda.safeParse({ fecha: '10/07/2026', primeraEtapa: Infinity, segundaEtapa: 0 }).success).toBe(false)
        expect(esquemas.deuda.safeParse({ fecha: '10/07/2026', primeraEtapa: 1, segundaEtapa: 0 }).success).toBe(true)
    })

    it('aviso rechaza un tipo desconocido', () => {
        expect(esquemas.avisos.safeParse([{ ...avisoValido, tipo: 'urgente' }]).success).toBe(false)
        for (const tipo of ['recordatorio', 'sancion', 'informativo']) {
            expect(esquemas.avisos.safeParse([{ ...avisoValido, tipo }]).success).toBe(true)
        }
    })

    it('las fechas de calendario y de vencimiento deben ser ISO válidas', () => {
        const eventos = structuredClone(POR_DEFECTO.eventos)
        eventos.feriados[0].fecha = '16/02/2026'
        expect(esquemas.eventos.safeParse(eventos).success).toBe(false)
        eventos.feriados[0].fecha = '2026-02-16'
        expect(esquemas.eventos.safeParse(eventos).success).toBe(true)
        expect(esquemas.avisos.safeParse([{ ...avisoValido, mostrarHasta: '2026-13-01' }]).success).toBe(false)
        expect(esquemas.avisos.safeParse([{ ...avisoValido, mostrarHasta: '2026-12-31' }]).success).toBe(true)
    })

    it('los valores por defecto conservan los datos de hoy', () => {
        expect(POR_DEFECTO.deuda).toEqual({ fecha: '10/07/2026', primeraEtapa: 42406.61, segundaEtapa: 16445.95 })
        expect(POR_DEFECTO.eventos.fijos[1]).toEqual({
            titulo: 'Atención a propietarios en oficina',
            dias: ['jueves'],
            horario: '04:00 PM - 07:00 PM',
            excluirFeriados: true,
        })
        expect(POR_DEFECTO.contactos.categorias[0].contactos[1].telefonos).toEqual(['(0414) 563.19.06'])
        expect(POR_DEFECTO.avisos).toEqual([])
    })
})
