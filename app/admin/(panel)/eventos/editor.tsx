'use client'

import { useState, type ReactNode } from 'react'
import { BarraGuardar, Campo, Casilla, EncabezadoEditor, ListaEditable } from '@/components/admin/formulario'
import { DIAS_SEMANA, type DiaSemana, type EventoFijo, type Eventos } from '@/lib/contenido/esquemas'
import { guardarSeccion } from '../acciones'

const CORTO: Record<DiaSemana, string> = { lunes: 'Lun', martes: 'Mar', miercoles: 'Mié', jueves: 'Jue', viernes: 'Vie', sabado: 'Sáb', domingo: 'Dom' }

const Bloque = ({ titulo, descripcion, children }: { titulo: string; descripcion: string; children: ReactNode }) => (
    <section className="mt-10 first:mt-0">
        <h2 className="font-display font-semibold text-2xl text-va-tinta dark:text-white">{titulo}</h2>
        <p className="mt-1 mb-4 text-sm text-va-piedra dark:text-slate-400">{descripcion}</p>
        {children}
    </section>
)

export default function EditorEventos({ inicial }: { inicial: Eventos }) {
    const [fijos, setFijos] = useState(inicial.fijos)
    const [feriados, setFeriados] = useState(inicial.feriados)
    const [religiosas, setReligiosas] = useState(inicial.religiosas)

    const cambiarDia = (evento: EventoFijo, dia: DiaSemana, marcado: boolean): EventoFijo => ({
        ...evento,
        // Se guardan en el orden de la semana, sin importar el orden en que se marcan.
        dias: DIAS_SEMANA.filter((d) => (d === dia ? marcado : evento.dias.includes(d))),
    })

    return (
        <main>
            <EncabezadoEditor titulo="Eventos" descripcion="Se muestran en el Calendario." />

            <Bloque titulo="Eventos fijos" descripcion="Se repiten cada semana, como el bombeo de agua.">
                <ListaEditable
                    elementos={fijos}
                    onCambio={setFijos}
                    nuevo={(): EventoFijo => ({ titulo: '', dias: [], horario: '', excluirFeriados: false })}
                    etiquetaAgregar="Agregar evento fijo"
                    titulo={(e, i) => e.titulo || `Evento ${i + 1}`}
                >
                    {(evento, cambiar) => (
                        <>
                            <Campo etiqueta="Título" valor={evento.titulo} onCambio={(v) => cambiar({ ...evento, titulo: v })} />
                            <fieldset>
                                <legend className="font-bold text-va-tinta dark:text-white">Días</legend>
                                <div className="mt-2 grid grid-cols-4 gap-2">
                                    {DIAS_SEMANA.map((dia) => {
                                        const marcado = evento.dias.includes(dia)
                                        return (
                                            <label
                                                key={dia}
                                                className={`flex items-center justify-center min-h-11 rounded-2xl border text-sm font-bold cursor-pointer has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-va-azul ${
                                                    marcado
                                                        ? 'bg-va-azul border-va-azul text-white dark:bg-sky-300 dark:border-sky-300 dark:text-va-noche'
                                                        : 'border-va-linea dark:border-white/15 text-va-tinta dark:text-white'
                                                }`}
                                            >
                                                <input type="checkbox" className="sr-only" checked={marcado} onChange={(e) => cambiar(cambiarDia(evento, dia, e.target.checked))} />
                                                {CORTO[dia]}
                                            </label>
                                        )
                                    })}
                                </div>
                                {evento.dias.length === 0 && <p className="mt-1 text-sm font-bold text-va-senal dark:text-red-300">Marca al menos un día.</p>}
                            </fieldset>
                            <Campo etiqueta="Horario" valor={evento.horario} onCambio={(v) => cambiar({ ...evento, horario: v })} placeholder="6:00 PM - 9:00 PM" />
                            <Casilla etiqueta="No aplica en feriados" marcada={evento.excluirFeriados} onCambio={(v) => cambiar({ ...evento, excluirFeriados: v })} />
                        </>
                    )}
                </ListaEditable>
            </Bloque>

            <Bloque titulo="Feriados" descripcion="Días feriados del año. Los eventos marcados «No aplica en feriados» no salen esos días.">
                <ListaEditable elementos={feriados} onCambio={setFeriados} nuevo={() => ({ fecha: '', titulo: '' })} etiquetaAgregar="Agregar feriado" titulo={(f, i) => f.titulo || `Feriado ${i + 1}`}>
                    {(feriado, cambiar) => (
                        <>
                            <Campo etiqueta="Fecha" tipo="date" valor={feriado.fecha} onCambio={(v) => cambiar({ ...feriado, fecha: v })} />
                            <Campo etiqueta="Nombre" valor={feriado.titulo} onCambio={(v) => cambiar({ ...feriado, titulo: v })} />
                        </>
                    )}
                </ListaEditable>
            </Bloque>

            <Bloque titulo="Fechas religiosas" descripcion="Se muestran en su propia lista y en el calendario.">
                <ListaEditable elementos={religiosas} onCambio={setReligiosas} nuevo={() => ({ fecha: '', titulo: '', nota: '' })} etiquetaAgregar="Agregar fecha religiosa" titulo={(r, i) => r.titulo || `Fecha ${i + 1}`}>
                    {(religiosa, cambiar) => (
                        <>
                            <Campo etiqueta="Fecha" tipo="date" valor={religiosa.fecha} onCambio={(v) => cambiar({ ...religiosa, fecha: v })} />
                            <Campo etiqueta="Nombre" valor={religiosa.titulo} onCambio={(v) => cambiar({ ...religiosa, titulo: v })} />
                            <Campo etiqueta="Nota" valor={religiosa.nota} onCambio={(v) => cambiar({ ...religiosa, nota: v })} multilinea />
                        </>
                    )}
                </ListaEditable>
            </Bloque>

            <BarraGuardar onGuardar={() => guardarSeccion('eventos', { fijos, feriados, religiosas })} />
        </main>
    )
}
