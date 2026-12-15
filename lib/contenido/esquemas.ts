import { z } from 'zod'

/** Secciones del sitio que se editan desde el panel. */
export const SECCIONES = ['deuda', 'avisos', 'eventos', 'horarios', 'contactos'] as const
export type Seccion = (typeof SECCIONES)[number]

export const DIAS_SEMANA = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'] as const
export type DiaSemana = (typeof DIAS_SEMANA)[number]

const texto = (max: number) => z.string().trim().min(1).max(max)
const textoOpcional = (max: number) => z.string().trim().max(max).optional()

const esFechaReal = (valor: string) => {
    const [a, m, d] = valor.split('-').map(Number)
    const fecha = new Date(Date.UTC(a, m - 1, d))
    return fecha.getUTCFullYear() === a && fecha.getUTCMonth() === m - 1 && fecha.getUTCDate() === d
}
/** Fecha de calendario en formato AAAA-MM-DD. */
const fechaIso = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Usa el formato AAAA-MM-DD').refine(esFechaReal, 'Fecha inválida')
const monto = z.number().finite().nonnegative()

export const esquemaDeuda = z.object({
    fecha: texto(40),
    primeraEtapa: monto,
    segundaEtapa: monto,
})

export const TIPOS_AVISO = ['recordatorio', 'sancion', 'informativo'] as const

export const esquemaAviso = z.object({
    id: texto(80),
    creado: z.string().datetime(),
    titulo: texto(120),
    fecha: texto(40),
    tipo: z.enum(TIPOS_AVISO),
    texto: texto(5000),
    adjunto: z
        .object({
            url: z.string().url().startsWith('https://'),
            nombre: texto(200),
            tipo: z.enum(['pdf', 'foto']),
        })
        .optional(),
    mostrarHasta: fechaIso.optional(),
    visible: z.boolean(),
})
export const esquemaAvisos = z.array(esquemaAviso).max(200)

export const esquemaEventoFijo = z.object({
    titulo: texto(120),
    dias: z.array(z.enum(DIAS_SEMANA)).min(1),
    horario: texto(80),
    excluirFeriados: z.boolean(),
})
export const esquemaEventos = z.object({
    fijos: z.array(esquemaEventoFijo).max(50),
    feriados: z.array(z.object({ fecha: fechaIso, titulo: texto(120) })).max(100),
    religiosas: z.array(z.object({ fecha: fechaIso, titulo: texto(120), nota: z.string().trim().max(300) })).max(100),
})

export const esquemaAreaHorario = z.object({
    area: texto(120),
    descripcion: textoOpcional(500),
    foto: z.string().trim().min(1).max(500).optional(),
    horarios: z.array(z.object({ dia: texto(80), horas: texto(120) })).max(20),
    cerrado: z.array(texto(80)).max(7),
})
export const esquemaHorarios = z.object({ areas: z.array(esquemaAreaHorario).max(50) })

export const esquemaContacto = z.object({
    nombre: texto(160),
    telefonos: z.array(texto(60)).max(10),
    whatsapp: z.array(texto(30)).max(10),
    correos: z.array(texto(120)).max(10),
    notas: textoOpcional(300),
})
export const esquemaContactos = z.object({
    categorias: z.array(z.object({ categoria: texto(120), contactos: z.array(esquemaContacto).max(50) })).max(30),
})

export type Deuda = z.infer<typeof esquemaDeuda>
export type Aviso = z.infer<typeof esquemaAviso>
export type Avisos = z.infer<typeof esquemaAvisos>
export type EventoFijo = z.infer<typeof esquemaEventoFijo>
export type Eventos = z.infer<typeof esquemaEventos>
export type AreaHorario = z.infer<typeof esquemaAreaHorario>
export type Horarios = z.infer<typeof esquemaHorarios>
export type Contacto = z.infer<typeof esquemaContacto>
export type Contactos = z.infer<typeof esquemaContactos>

export type Contenido = {
    deuda: Deuda
    avisos: Avisos
    eventos: Eventos
    horarios: Horarios
    contactos: Contactos
}

export const esquemas: { [S in Seccion]: z.ZodType<Contenido[S], z.ZodTypeDef, unknown> } = {
    deuda: esquemaDeuda,
    avisos: esquemaAvisos,
    eventos: esquemaEventos,
    horarios: esquemaHorarios,
    contactos: esquemaContactos,
}
