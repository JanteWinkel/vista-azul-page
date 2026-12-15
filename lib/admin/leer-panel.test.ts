import { afterEach, describe, expect, it, vi } from 'vitest'
import { leerContenidoEstricto } from '@/lib/contenido/leer'
import { POR_DEFECTO } from '@/lib/contenido/por-defecto'
import { leerParaPanel } from './leer-panel'

vi.mock('@/lib/contenido/leer', () => ({ leerContenidoEstricto: vi.fn() }))
afterEach(() => vi.clearAllMocks())

describe('leerParaPanel', () => {
    it('entrega los datos leídos', async () => {
        vi.mocked(leerContenidoEstricto).mockResolvedValue(POR_DEFECTO.avisos)
        expect(await leerParaPanel('avisos')).toEqual({ ok: true, datos: POR_DEFECTO.avisos })
    })

    it('si la lectura falla no entrega datos (el editor no se muestra y no se puede guardar encima)', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        vi.mocked(leerContenidoEstricto).mockRejectedValue(new TypeError('fetch failed'))
        expect(await leerParaPanel('avisos')).toEqual({ ok: false })
    })
})
