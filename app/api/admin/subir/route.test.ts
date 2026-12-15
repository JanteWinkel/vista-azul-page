import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { haySesion } from '@/lib/admin/sesion-servidor'
import { POST } from './route'

vi.mock('@/lib/admin/sesion-servidor', () => ({ haySesion: vi.fn() }))

const pedir = (pathname: string) =>
    POST(
        new Request('http://localhost:3001/api/admin/subir', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ type: 'blob.generate-client-token', payload: { pathname, callbackUrl: 'http://localhost:3001/api/admin/subir', clientPayload: null, multipart: false } }),
        }),
    )

beforeEach(() => vi.stubEnv('BLOB_READ_WRITE_TOKEN', 'vercel_blob_rw_tiendaprueba_0123456789abcdef'))
afterEach(() => {
    vi.unstubAllEnvs()
    vi.clearAllMocks()
})

describe('POST /api/admin/subir', () => {
    it('sin sesión no entrega permiso de subida', async () => {
        vi.mocked(haySesion).mockReturnValue(false)
        const r = await pedir('adjuntos/acta.pdf')
        expect(r.status).toBe(400)
        expect(await r.json()).toEqual({ error: 'Tu sesión venció. Vuelve a entrar.' })
    })

    it('con sesión rechaza rutas fuera de adjuntos/ o fotos/', async () => {
        vi.mocked(haySesion).mockReturnValue(true)
        const r = await pedir('contenido/deuda.json')
        expect(r.status).toBe(400)
        expect(await r.json()).toEqual({ error: 'Tipo de archivo no permitido.' })
    })

    it('con sesión y ruta válida entrega un permiso de subida', async () => {
        vi.mocked(haySesion).mockReturnValue(true)
        const r = await pedir('adjuntos/acta.pdf')
        expect(r.status).toBe(200)
        expect(await r.json()).toMatchObject({ type: 'blob.generate-client-token', clientToken: expect.any(String) })
    })
})
