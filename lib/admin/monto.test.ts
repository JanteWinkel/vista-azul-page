import { describe, expect, it } from 'vitest'
import { leerMonto } from './monto'

describe('leerMonto', () => {
    it.each([
        ['42406.61', 42406.61],
        ['42406,61', 42406.61],
        ['42.406,61', 42406.61],
        ['42,406.61', 42406.61],
        ['1.234.567', 1234567],
        ['1,234,567.5', 1234567.5],
        [' 16445,95 ', 16445.95],
        ['$ 16.445,95', 16445.95],
        ['0', 0],
    ])('lee %s como %d', (texto, esperado) => {
        expect(leerMonto(texto)).toBe(esperado)
    })

    it.each(['50.000', '42.406', '58,000', '1.000', '$ 16.445'])(
        'rechaza %s: un solo separador con 3 cifras puede ser miles o decimales, y nunca se debe guardar dividido entre mil',
        (texto) => {
            expect(leerMonto(texto)).toBeNull()
        },
    )

    it.each([
        ['50.000,00', 50000],
        ['42.406,5', 42406.5],
        ['1.5', 1.5],
        ['0,25', 0.25],
        ['42406', 42406],
    ])('sigue leyendo %s como %d', (texto, esperado) => {
        expect(leerMonto(texto)).toBe(esperado)
    })

    it.each(['', '   ', 'abc', '42,4,06', '-5', '12.5.6,7,8', '1,2.3,4'])('rechaza %s', (texto) => {
        expect(leerMonto(texto)).toBeNull()
    })
})
