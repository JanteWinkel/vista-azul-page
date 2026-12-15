import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BlobNotFoundError, head, put } from '@vercel/blob'
import { revalidateTag } from 'next/cache'
import { POR_DEFECTO } from './por-defecto'
import { guardarContenido, seccionesFaltantes } from './guardar'

vi.mock('@vercel/blob', async (original) => ({ ...(await original<typeof import('@vercel/blob')>()), head: vi.fn(), put: vi.fn() }))
vi.mock('next/cache', () => ({ revalidateTag: vi.fn(), unstable_cache: vi.fn((fn: () => unknown) => fn) }))

const putMock = vi.mocked(put)
const headMock = vi.mocked(head)

beforeEach(() => {
    vi.stubEnv('BLOB_READ_WRITE_TOKEN', 'vercel_blob_rw_prueba_123')
    vi.spyOn(console, 'error').mockImplementation(() => {})
    putMock.mockResolvedValue({ url: 'https://x.public.blob.vercel-storage.com/a' } as Awaited<ReturnType<typeof put>>)
})
afterEach(() => {
    vi.unstubAllEnvs()
    vi.clearAllMocks()
})

describe('guardarContenido', () => {
    it('rechaza una sección inexistente sin escribir', async () => {
        const r = await guardarContenido('pagos', {})
        expect(r.ok).toBe(false)
        expect(putMock).not.toHaveBeenCalled()
    })

    it('rechaza datos de otra sección sin escribir', async () => {
        expect((await guardarContenido('deuda', POR_DEFECTO.contactos)).ok).toBe(false)
        expect((await guardarContenido('contactos', POR_DEFECTO.deuda)).ok).toBe(false)
        expect(putMock).not.toHaveBeenCalled()
    })

    it('rechaza datos inválidos con un mensaje en español que nombra el campo', async () => {
        const r = await guardarContenido('deuda', { ...POR_DEFECTO.deuda, primeraEtapa: -5 })
        expect(r).toMatchObject({ ok: false })
        expect(!r.ok && r.error).toContain('primeraEtapa')
        expect(putMock).not.toHaveBeenCalled()
    })

    it('explica el error en español, con posiciones contadas desde 1', async () => {
        const contactos = structuredClone(POR_DEFECTO.contactos)
        contactos.categorias[0].contactos[1].telefonos[0] = '   '
        expect(await guardarContenido('contactos', contactos)).toEqual({
            ok: false,
            error: 'Revisa «categorias 1 › contactos 2 › telefonos 1»: no puede quedar vacío.',
        })
        expect(await guardarContenido('deuda', { ...POR_DEFECTO.deuda, primeraEtapa: -5 })).toEqual({
            ok: false,
            error: 'Revisa «primeraEtapa»: no puede ser negativo.',
        })
        const eventos = structuredClone(POR_DEFECTO.eventos)
        eventos.feriados[0].fecha = '2026-02-30'
        expect(await guardarContenido('eventos', eventos)).toEqual({ ok: false, error: 'Revisa «feriados 1 › fecha»: Fecha inválida.' })
    })

    it('en los avisos nombra el aviso por su posición, contada desde 1', async () => {
        const avisos = [
            { id: 'a', creado: '2026-12-14T12:00:00.000Z', titulo: 'Corte de agua', fecha: '14/12/2026', tipo: 'informativo', texto: 'x', visible: true },
            { id: 'b', creado: '2026-12-14T12:00:00.000Z', titulo: ' ', fecha: '14/12/2026', tipo: 'informativo', texto: 'x', visible: true },
        ]
        expect(await guardarContenido('avisos', avisos)).toEqual({ ok: false, error: 'Revisa «aviso 2 › titulo»: no puede quedar vacío.' })
    })

    it('sin token responde que el almacenamiento no está configurado', async () => {
        vi.stubEnv('BLOB_READ_WRITE_TOKEN', '')
        expect(await guardarContenido('deuda', POR_DEFECTO.deuda)).toEqual({ ok: false, error: 'El almacenamiento no está configurado.' })
        expect(putMock).not.toHaveBeenCalled()
    })

    it('con datos válidos escribe el contenido y un respaldo e invalida la etiqueta', async () => {
        expect(await guardarContenido('deuda', POR_DEFECTO.deuda)).toEqual({ ok: true })
        expect(putMock).toHaveBeenCalledTimes(2)
        const [ruta, cuerpo, opciones] = putMock.mock.calls[0]
        expect(ruta).toBe('contenido/deuda.json')
        expect(JSON.parse(cuerpo as string)).toEqual(POR_DEFECTO.deuda)
        expect(opciones).toEqual({ access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 60 })
        const [rutaRespaldo, , opcionesRespaldo] = putMock.mock.calls[1]
        expect(rutaRespaldo).toMatch(/^respaldos\/deuda\/\d{4}-\d{2}-\d{2}T[\d-]+Z\.json$/)
        expect(opcionesRespaldo).toMatchObject({ access: 'public', addRandomSuffix: true })
        expect(revalidateTag).toHaveBeenCalledWith('contenido-deuda')
    })

    it('guarda los datos ya limpiados por el esquema', async () => {
        await guardarContenido('deuda', { ...POR_DEFECTO.deuda, fecha: '  01/12/2026  ' })
        expect(JSON.parse(putMock.mock.calls[0][1] as string).fecha).toBe('01/12/2026')
    })

    it('si put falla devuelve un error claro y no invalida la caché', async () => {
        putMock.mockRejectedValue(new Error('red'))
        expect(await guardarContenido('deuda', POR_DEFECTO.deuda)).toEqual({ ok: false, error: 'No se pudo guardar. Intenta de nuevo.' })
        expect(revalidateTag).not.toHaveBeenCalled()
    })
})

describe('seccionesFaltantes', () => {
    it('devuelve las secciones que todavía no están en Blob', async () => {
        headMock.mockImplementation(async (ruta) => {
            if (ruta === 'contenido/avisos.json' || ruta === 'contenido/eventos.json') throw new BlobNotFoundError()
            return {} as Awaited<ReturnType<typeof head>>
        })
        expect(await seccionesFaltantes()).toEqual(['avisos', 'eventos'])
    })

    it('sin token no informa secciones faltantes', async () => {
        vi.stubEnv('BLOB_READ_WRITE_TOKEN', '')
        expect(await seccionesFaltantes()).toEqual([])
        expect(headMock).not.toHaveBeenCalled()
    })
})
