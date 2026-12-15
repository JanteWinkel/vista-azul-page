import { DIAS_SEMANA, type DiaSemana, type EventoFijo, type Eventos } from './esquemas'

/** Colores de los eventos fijos en el calendario grande, por orden en la lista. */
export const COLORES_EVENTOS = ['#2E9BD6', '#1F9D6B', '#8B5CF6', '#0F3450'] as const
export const COLOR_FERIADO = '#EE6A12'
export const COLOR_RELIGIOSA = '#E0A800'

const NOMBRES_DIA: Record<DiaSemana, string> = {
    lunes: 'Lunes',
    martes: 'Martes',
    miercoles: 'Miércoles',
    jueves: 'Jueves',
    viernes: 'Viernes',
    sabado: 'Sábado',
    domingo: 'Domingo',
}

/** Convierte AAAA-MM-DD en una fecha local (sin correrse de día por la zona horaria). */
export function fechaLocal(iso: string): Date {
    const [a, m, d] = iso.split('-').map(Number)
    return new Date(a, m - 1, d)
}

export function diaSemanaDe(fecha: Date): DiaSemana {
    // getDay(): 0 es domingo; DIAS_SEMANA empieza en lunes.
    return DIAS_SEMANA[(fecha.getDay() + 6) % 7]
}

export function etiquetaDia(dia: DiaSemana, excluirFeriados: boolean): string {
    return excluirFeriados ? `${NOMBRES_DIA[dia]} (Excluyendo feriados)` : NOMBRES_DIA[dia]
}

export const colorEvento = (indice: number) => COLORES_EVENTOS[indice % COLORES_EVENTOS.length]

const mismoDia = (a: Date, b: Date) => a.toDateString() === b.toDateString()

/** Eventos fijos y fechas especiales (feriados y religiosas) de un día del calendario. */
export function eventosDelDia(
    fecha: Date,
    eventos: Eventos,
): { fijos: (EventoFijo & { color: string })[]; feriados: { titulo: string; color: string }[] } {
    const feriados = [
        ...eventos.feriados.filter((f) => mismoDia(fechaLocal(f.fecha), fecha)).map((f) => ({ titulo: f.titulo, color: COLOR_FERIADO })),
        ...eventos.religiosas.filter((r) => mismoDia(fechaLocal(r.fecha), fecha)).map((r) => ({ titulo: r.titulo, color: COLOR_RELIGIOSA })),
    ]
    const esFeriado = eventos.feriados.some((f) => mismoDia(fechaLocal(f.fecha), fecha))
    const dia = diaSemanaDe(fecha)
    const fijos = eventos.fijos
        .map((evento, indice) => ({ ...evento, color: colorEvento(indice) }))
        .filter((evento) => evento.dias.includes(dia) && !(evento.excluirFeriados && esFeriado))
    return { fijos, feriados }
}
