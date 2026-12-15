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

    it.each(['', '   ', 'abc', '42,4,06', '-5', '12.5.6,7,8', '1,2.3,4'])('rechaza %s', (texto) => {
        expect(leerMonto(texto)).toBeNull()
    })
})
