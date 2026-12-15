'use client'
/* eslint-disable @next/next/no-img-element */

import { useState } from 'react'
import { BarraGuardar, Campo, EncabezadoEditor, ListaDeTextos, ListaEditable } from '@/components/admin/formulario'
import SubirArchivo from '@/components/admin/subir-archivo'
import type { AreaHorario, Horarios } from '@/lib/contenido/esquemas'
import { guardarSeccion } from '../acciones'

const areaNueva = (): AreaHorario => ({ area: '', descripcion: '', horarios: [{ dia: '', horas: '' }], cerrado: [] })

export default function EditorHorarios({ inicial }: { inicial: Horarios }) {
    const [areas, setAreas] = useState(inicial.areas)

    return (
        <main>
            <EncabezadoEditor titulo="Horarios" descripcion="Las áreas con foto se muestran arriba, en tarjetas grandes." />
            <ListaEditable elementos={areas} onCambio={setAreas} nuevo={areaNueva} etiquetaAgregar="Agregar área" titulo={(a, i) => a.area || `Área ${i + 1}`}>
                {(area, cambiar) => (
                    <>
                        <Campo etiqueta="Nombre del área" valor={area.area} onCambio={(v) => cambiar({ ...area, area: v })} />
                        <Campo etiqueta="Descripción" valor={area.descripcion ?? ''} onCambio={(v) => cambiar({ ...area, descripcion: v })} multilinea />
                        <div>
                            <p className="font-bold text-va-tinta dark:text-white">Foto</p>
                            {area.foto ? (
                                <div className="mt-2 space-y-2">
                                    <img src={area.foto} alt={area.area} className="w-full max-h-48 object-cover rounded-2xl" />
                                    <div className="flex flex-wrap gap-2">
                                        <SubirArchivo carpeta="fotos" etiqueta="Cambiar foto" onSubido={(a) => cambiar({ ...area, foto: a.url })} />
                                        <button type="button" onClick={() => cambiar({ ...area, foto: undefined })} className="min-h-11 px-3 text-sm font-bold text-va-senal dark:text-red-300">
                                            Quitar foto
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="mt-2">
                                    <SubirArchivo carpeta="fotos" etiqueta="Agregar foto" onSubido={(a) => cambiar({ ...area, foto: a.url })} />
                                </div>
                            )}
                        </div>
                        <div>
                            <p className="font-bold text-va-tinta dark:text-white">Horarios</p>
                            <div className="mt-2">
                                <ListaEditable
                                    elementos={area.horarios}
                                    onCambio={(horarios) => cambiar({ ...area, horarios })}
                                    nuevo={() => ({ dia: '', horas: '' })}
                                    etiquetaAgregar="Agregar horario"
                                    titulo={(h, i) => h.dia || `Horario ${i + 1}`}
                                >
                                    {(h, cambiarHorario) => (
                                        <>
                                            <Campo etiqueta="Días" valor={h.dia} onCambio={(v) => cambiarHorario({ ...h, dia: v })} placeholder="Lunes a Viernes" />
                                            <Campo etiqueta="Horas" valor={h.horas} onCambio={(v) => cambiarHorario({ ...h, horas: v })} placeholder="9:00 AM - 7:00 PM" />
                                        </>
                                    )}
                                </ListaEditable>
                            </div>
                        </div>
                        <ListaDeTextos etiqueta="Días de mantenimiento (cerrado)" valores={area.cerrado} onCambio={(cerrado) => cambiar({ ...area, cerrado })} etiquetaAgregar="Agregar día" />
                    </>
                )}
            </ListaEditable>
            <BarraGuardar onGuardar={() => guardarSeccion('horarios', { areas })} />
        </main>
    )
}
