export const TIPOS_PERMITIDOS = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']
export const TAMANO_MAXIMO = 10 * 1024 * 1024

const RUTA_PERMITIDA = /^(adjuntos|fotos)\/[A-Za-z0-9][A-Za-z0-9._-]*\.(pdf|jpe?g|png|webp)$/i

/** Solo se suben archivos sueltos dentro de adjuntos/ o fotos/, con extensión de PDF o imagen. */
export function rutaDeSubidaValida(pathname: string): boolean {
    return RUTA_PERMITIDA.test(pathname) && !pathname.includes('..')
}

/** Convierte el nombre de un archivo del teléfono en uno seguro para la ruta: sin acentos ni espacios. */
export function nombreSeguro(nombre: string): string {
    const punto = nombre.lastIndexOf('.')
    const base = (punto > 0 ? nombre.slice(0, punto) : nombre)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^A-Za-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60)
    const extension = punto > 0 ? nombre.slice(punto + 1).toLowerCase() : ''
    return `${base || 'archivo'}.${extension}`
}
