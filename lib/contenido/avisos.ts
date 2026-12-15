import type { Aviso } from './esquemas'

const formatoCaracas = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Caracas',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
})

/** Fecha de hoy en Venezuela, como AAAA-MM-DD. */
export function hoyEnCaracas(ahora: Date): string {
    return formatoCaracas.format(ahora)
}

/** Avisos visibles y no vencidos (vencen al terminar el día `mostrarHasta`), del más nuevo al más viejo. */
export function avisosVigentes(avisos: Aviso[], hoy: string): Aviso[] {
    return avisos
        .filter((aviso) => aviso.visible && (!aviso.mostrarHasta || hoy <= aviso.mostrarHasta))
        .sort((a, b) => b.creado.localeCompare(a.creado))
}

/** Divide el texto de un aviso en párrafos separados por una línea en blanco. */
export function parrafos(texto: string): string[] {
    return texto
        .replace(/\r\n/g, '\n')
        .split(/\n\s*\n/)
        .map((bloque) => bloque.trim())
        .filter(Boolean)
}
