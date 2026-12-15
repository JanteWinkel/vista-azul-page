import { describe, expect, it } from 'vitest'
import { nombreSeguro, rutaDeSubidaValida, TAMANO_MAXIMO, TIPOS_PERMITIDOS } from './subida'

describe('subida de archivos', () => {
    it('acepta adjuntos y fotos con extensiones permitidas', () => {
        for (const ruta of ['adjuntos/acta.pdf', 'fotos/piscina.webp', 'fotos/cancha.JPG', 'adjuntos/carta-2026.jpeg', 'fotos/a.png']) {
            expect(rutaDeSubidaValida(ruta), ruta).toBe(true)
        }
    })

    it('rechaza otras carpetas, saltos de carpeta y extensiones no permitidas', () => {
        for (const ruta of ['contenido/deuda.json', 'adjuntos/../contenido/deuda.json', 'adjuntos/virus.exe', 'otra/foto.jpg', 'adjuntos/', 'adjuntos/sub/acta.pdf', '/adjuntos/acta.pdf', 'adjuntos\\acta.pdf']) {
            expect(rutaDeSubidaValida(ruta), ruta).toBe(false)
        }
    })

    it('limita tipos y tamaño', () => {
        expect(TIPOS_PERMITIDOS).toEqual(['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
        expect(TAMANO_MAXIMO).toBe(10 * 1024 * 1024)
    })
})

describe('nombreSeguro', () => {
    it('quita acentos, espacios y símbolos y deja una ruta válida', () => {
        expect(nombreSeguro('Acta Asamblea Año 2026.PDF')).toBe('Acta-Asamblea-Ano-2026.pdf')
        expect(nombreSeguro('foto (1).jpeg')).toBe('foto-1.jpeg')
        expect(nombreSeguro('¿?.png')).toBe('archivo.png')
        expect(rutaDeSubidaValida(`adjuntos/${nombreSeguro('Carta Corpoelec #3.pdf')}`)).toBe(true)
    })
})
