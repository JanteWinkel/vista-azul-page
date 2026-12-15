/**
 * Prueba con el unstable_cache y el fetch parcheado reales de Next 14 (sin simularlos), en la misma
 * situación que una página estática o su regeneración (isStaticGeneration: true).
 */
import { AsyncLocalStorage } from 'node:async_hooks'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

;(globalThis as { AsyncLocalStorage?: unknown }).AsyncLocalStorage = AsyncLocalStorage

vi.mock('@vercel/blob', async (original) => ({ ...(await original<typeof import('@vercel/blob')>()), head: vi.fn() }))

const deudaGuardada = { fecha: '01/12/2026', primeraEtapa: 100, segundaEtapa: 50.5 }
let servidor: Server
let url = ''

beforeAll(async () => {
    servidor = createServer((_, respuesta) => {
        respuesta.setHeader('content-type', 'application/json')
        respuesta.end(JSON.stringify(deudaGuardada))
    })
    await new Promise<void>((listo) => servidor.listen(0, '127.0.0.1', listo))
    url = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}/contenido/deuda.json`
})
afterAll(() => servidor.close())
beforeEach(() => vi.stubEnv('BLOB_READ_WRITE_TOKEN', 'vercel_blob_rw_prueba_123'))

describe('leerContenido dentro de una generación estática real de Next', () => {
    it('devuelve lo guardado en Blob, no los valores por defecto', async () => {
        const { staticGenerationAsyncStorage } = await import('next/dist/client/components/static-generation-async-storage.external.js')
        const { DynamicServerError } = await import('next/dist/client/components/hooks-server-context.js')
        const { patchFetch } = await import('next/dist/server/lib/patch-fetch.js')
        patchFetch({ serverHooks: { DynamicServerError }, staticGenerationAsyncStorage } as unknown as Parameters<typeof patchFetch>[0])

        const { head } = await import('@vercel/blob')
        vi.mocked(head).mockResolvedValue({ url, uploadedAt: new Date('2026-12-14T15:00:00Z') } as Awaited<ReturnType<typeof head>>)
        const { leerContenido } = await import('./leer')

        const memoria = new Map<string, unknown>()
        const incrementalCache = {
            isOnDemandRevalidate: false,
            fetchCacheKey: async (clave: string) => `k${clave}`,
            get: async (clave: string) => (memoria.has(clave) ? { value: memoria.get(clave), isStale: false } : null),
            set: async (clave: string, valor: unknown) => void memoria.set(clave, valor),
            lock: async () => async () => {},
        }
        const store = { isStaticGeneration: true, urlPathname: '/finanzas', incrementalCache, isDraftMode: false, isRevalidate: false, prerenderState: null }

        const leido = await staticGenerationAsyncStorage.run(store as never, () => leerContenido('deuda'))
        expect(leido).toEqual(deudaGuardada)
    })
})
