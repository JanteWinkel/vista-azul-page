import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BlobNotFoundError, head } from '@vercel/blob'
import { unstable_cache } from 'next/cache'
import { POR_DEFECTO } from './por-defecto'
import { interpretarContenido, leerContenido } from './leer'

vi.mock('@vercel/blob', async (original) => ({ ...(await original<typeof import('@vercel/blob')>()), head: vi.fn() }))
vi.mock('next/cache', () => ({ unstable_cache: vi.fn((fn: () => unknown) => fn) }))

const headMock = vi.mocked(head)
const fetchMock = vi.fn()
const subido = new Date('2026-12-14T15:00:00Z')
const deudaGuardada = { fecha: '01/12/2026', primeraEtapa: 100, segundaEtapa: 50.5 }

beforeEach(() => {
    vi.stubEnv('BLOB_READ_WRITE_TOKEN', 'vercel_blob_rw_prueba_123')
    vi.stubGlobal('fetch', fetchMock)
    vi.spyOn(console, 'error').mockImplementation(() => {})
    headMock.mockResolvedValue({ url: 'https://tienda.public.blob.vercel-storage.com/contenido/deuda.json', uploadedAt: subido } as Awaited<ReturnType<typeof head>>)
    fetchMock.mockResolvedValue(new Response(JSON.stringify(deudaGuardada), { status: 200 }))
})
afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.clearAllMocks()
})

describe('leerContenido', () => {
    it('sin token devuelve los valores por defecto y no llama a head', async () => {
        vi.stubEnv('BLOB_READ_WRITE_TOKEN', '')
        expect(await leerContenido('deuda')).toEqual(POR_DEFECTO.deuda)
        expect(headMock).not.toHaveBeenCalled()
    })

    it('si el blob no existe devuelve los valores por defecto', async () => {
        headMock.mockRejectedValue(new BlobNotFoundError())
        expect(await leerContenido('deuda')).toEqual(POR_DEFECTO.deuda)
    })

    it('si el JSON no cumple el esquema devuelve los valores por defecto', async () => {
        fetchMock.mockResolvedValue(new Response(JSON.stringify({ fecha: 'x', primeraEtapa: -3 }), { status: 200 }))
        expect(await leerContenido('deuda')).toEqual(POR_DEFECTO.deuda)
    })

    it('si el JSON es válido devuelve esos datos, pidiendo la versión exacta sin caché', async () => {
        expect(await leerContenido('deuda')).toEqual(deudaGuardada)
        expect(headMock).toHaveBeenCalledWith('contenido/deuda.json')
        expect(fetchMock).toHaveBeenCalledWith(
            `https://tienda.public.blob.vercel-storage.com/contenido/deuda.json?v=${subido.getTime()}`,
            { cache: 'no-store' },
        )
        expect(vi.mocked(unstable_cache)).toHaveBeenCalledWith(expect.any(Function), ['contenido', 'deuda'], { tags: ['contenido-deuda'] })
    })

    it('una falla de red no queda en caché: la función cacheada lanza y leerContenido usa los valores por defecto', async () => {
        fetchMock.mockRejectedValue(new TypeError('fetch failed'))
        expect(await leerContenido('deuda')).toEqual(POR_DEFECTO.deuda)
        const cacheada = vi.mocked(unstable_cache).mock.calls[0][0] as () => Promise<unknown>
        await expect(cacheada()).rejects.toThrow('fetch failed')
    })

    it('una respuesta HTTP de error tampoco queda en caché', async () => {
        fetchMock.mockResolvedValue(new Response('error', { status: 500 }))
        expect(await leerContenido('deuda')).toEqual(POR_DEFECTO.deuda)
        const cacheada = vi.mocked(unstable_cache).mock.calls[0][0] as () => Promise<unknown>
        fetchMock.mockResolvedValue(new Response('error', { status: 500 }))
        await expect(cacheada()).rejects.toThrow()
    })
})

describe('interpretarContenido', () => {
    it('rechaza datos de otra sección', () => {
        expect(interpretarContenido('deuda', POR_DEFECTO.avisos)).toBeNull()
        expect(interpretarContenido('deuda', POR_DEFECTO.contactos)).toBeNull()
    })
})
