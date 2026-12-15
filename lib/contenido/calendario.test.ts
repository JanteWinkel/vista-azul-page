import { describe, expect, it } from 'vitest'
import { POR_DEFECTO } from './por-defecto'
import { diaSemanaDe, etiquetaDia, eventosDelDia, fechaLocal } from './calendario'

const eventos = POR_DEFECTO.eventos
const titulos = (lista: { titulo: string }[]) => lista.map((e) => e.titulo)

describe('calendario', () => {
    it('fechaLocal crea la fecha en hora local, sin correrse de día', () => {
        const f = fechaLocal('2026-02-16')
        expect([f.getFullYear(), f.getMonth(), f.getDate()]).toEqual([2026, 1, 16])
    })

    it('diaSemanaDe nombra el día', () => {
        expect(diaSemanaDe(fechaLocal('2026-02-09'))).toBe('lunes')
        expect(diaSemanaDe(fechaLocal('2026-02-11'))).toBe('miercoles')
        expect(diaSemanaDe(fechaLocal('2026-02-15'))).toBe('domingo')
    })

    it('un lunes devuelve el bombeo con su color', () => {
        const dia = eventosDelDia(fechaLocal('2026-02-09'), eventos)
        expect(dia.fijos).toHaveLength(1)
        expect(dia.fijos[0]).toMatchObject({ titulo: 'Bombeo de agua a los TH', color: '#2E9BD6' })
        expect(dia.feriados).toEqual([])
    })

    it('un jueves normal devuelve la atención a propietarios', () => {
        expect(titulos(eventosDelDia(fechaLocal('2026-02-12'), eventos).fijos)).toEqual(['Atención a propietarios en oficina'])
    })

    it('un jueves feriado no tiene atención pero sí el feriado', () => {
        const dia = eventosDelDia(fechaLocal('2026-04-02'), eventos)
        expect(dia.fijos).toEqual([])
        expect(titulos(dia.feriados)).toEqual(['Jueves Santo'])
    })

    it('el calendario incluye Año Nuevo y las fechas religiosas de la lista', () => {
        expect(eventosDelDia(fechaLocal('2026-01-01'), eventos).feriados).toEqual([{ titulo: 'Año Nuevo', color: '#EE6A12' }])
        expect(eventosDelDia(fechaLocal('2026-05-31'), eventos).feriados).toEqual([{ titulo: 'Visitación de la virgen María', color: '#E0A800' }])
    })

    it('etiquetaDia arma el texto de cada día', () => {
        expect(etiquetaDia('jueves', true)).toBe('Jueves (Excluyendo feriados)')
        expect(etiquetaDia('miercoles', false)).toBe('Miércoles')
        expect(etiquetaDia('sabado', false)).toBe('Sábado')
    })
})
