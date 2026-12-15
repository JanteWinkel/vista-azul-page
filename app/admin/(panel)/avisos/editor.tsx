'use client'

import { useState } from 'react'
import { Eye, EyeOff, FileText, Plus, Trash2 } from 'lucide-react'
import AvisoEditable from '@/components/avisos/aviso-editable'
import { BarraGuardar, Campo, Casilla, EncabezadoEditor } from '@/components/admin/formulario'
import SubirArchivo from '@/components/admin/subir-archivo'
import { avisoNuevo, estadoAviso, hoyEnCaracas } from '@/lib/contenido/avisos'
import { TIPOS_AVISO, type Aviso } from '@/lib/contenido/esquemas'
import { guardarSeccion } from '../acciones'

const NOMBRE_TIPO: Record<Aviso['tipo'], string> = { recordatorio: 'Recordatorio (naranja)', sancion: 'Sanción (rojo)', informativo: 'Informativo (azul)' }

const INSIGNIA = {
    visible: { texto: 'Visible', clase: 'bg-green-100 text-green-800 dark:bg-green-950/60 dark:text-green-200' },
    oculto: { texto: 'Oculto', clase: 'bg-slate-200 text-slate-700 dark:bg-white/10 dark:text-slate-300' },
    vencido: { texto: 'Vencido', clase: 'bg-orange-100 text-orange-900 dark:bg-orange-950/60 dark:text-orange-200' },
}

const claseBoton =
    'inline-flex items-center gap-1.5 min-h-11 rounded-full px-3.5 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-va-azul'

export default function EditorAvisos({ inicial }: { inicial: Aviso[] }) {
    const [avisos, setAvisos] = useState(inicial)
    const [vistaPrevia, setVistaPrevia] = useState<string | null>(null)
    const hoy = hoyEnCaracas(new Date())

    const cambiar = (id: string, cambios: Partial<Aviso>) => setAvisos((lista) => lista.map((a) => (a.id === id ? { ...a, ...cambios } : a)))
    const borrar = (aviso: Aviso) => {
        if (window.confirm(`¿Borrar el aviso «${aviso.titulo || 'sin título'}»? Se quita del sitio cuando guardes.`)) {
            setAvisos((lista) => lista.filter((a) => a.id !== aviso.id))
        }
    }

    return (
        <main>
            <EncabezadoEditor
                titulo="Avisos"
                descripcion="Salen en la portada, del más nuevo al más viejo, antes de los avisos especiales. Para separar párrafos deja una línea en blanco."
            />
            <button type="button" onClick={() => setAvisos((lista) => [avisoNuevo(new Date()), ...lista])} className={`${claseBoton} border-2 border-dashed border-va-azul/50 dark:border-sky-300/50 text-va-azul dark:text-sky-300`}>
                <Plus className="w-4 h-4" />
                Nuevo aviso
            </button>

            {avisos.length === 0 && <p className="mt-6 text-va-piedra dark:text-slate-400">Todavía no hay avisos publicados desde el panel.</p>}

            <div className="mt-4 space-y-4">
                {avisos.map((aviso) => {
                    const estado = INSIGNIA[estadoAviso(aviso, hoy)]
                    const abierta = vistaPrevia === aviso.id
                    return (
                        <article key={aviso.id} className="rounded-3xl border border-va-linea dark:border-white/10 bg-white dark:bg-va-marea p-4 space-y-4">
                            <div className="flex items-start justify-between gap-3">
                                <p className="font-display font-semibold text-lg text-va-tinta dark:text-white">{aviso.titulo || 'Aviso sin título'}</p>
                                <span className={`flex-shrink-0 rounded-full px-3 py-1 text-xs font-bold ${estado.clase}`}>{estado.texto}</span>
                            </div>
                            <Campo etiqueta="Título" valor={aviso.titulo} onCambio={(v) => cambiar(aviso.id, { titulo: v })} />
                            <Campo etiqueta="Fecha" valor={aviso.fecha} onCambio={(v) => cambiar(aviso.id, { fecha: v })} ayuda="Como se verá, por ejemplo 14/12/2026 o «Sábado 20 de diciembre»" />
                            <label className="block">
                                <span className="block font-bold text-va-tinta dark:text-white">Tipo</span>
                                <select
                                    value={aviso.tipo}
                                    onChange={(e) => cambiar(aviso.id, { tipo: e.target.value as Aviso['tipo'] })}
                                    className="mt-1.5 w-full min-h-12 rounded-2xl border border-va-linea dark:border-white/15 bg-white dark:bg-va-noche px-4 text-base text-va-tinta dark:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-va-azul"
                                >
                                    {TIPOS_AVISO.map((tipo) => (
                                        <option key={tipo} value={tipo}>{NOMBRE_TIPO[tipo]}</option>
                                    ))}
                                </select>
                            </label>
                            <Campo etiqueta="Texto" valor={aviso.texto} onCambio={(v) => cambiar(aviso.id, { texto: v })} multilinea />

                            <div>
                                <p className="font-bold text-va-tinta dark:text-white">Adjunto (PDF o foto)</p>
                                {aviso.adjunto ? (
                                    <div className="mt-2 flex flex-wrap items-center gap-2">
                                        <a href={aviso.adjunto.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-11 text-sm font-bold text-va-azul dark:text-sky-300 break-all">
                                            <FileText className="w-4 h-4 flex-shrink-0" />
                                            {aviso.adjunto.nombre}
                                        </a>
                                        <button type="button" onClick={() => cambiar(aviso.id, { adjunto: undefined })} className={`${claseBoton} text-va-senal dark:text-red-300`}>
                                            Quitar adjunto
                                        </button>
                                    </div>
                                ) : (
                                    <div className="mt-2">
                                        <SubirArchivo carpeta="adjuntos" etiqueta="Subir PDF o foto" onSubido={(adjunto) => cambiar(aviso.id, { adjunto })} />
                                    </div>
                                )}
                            </div>

                            <Campo
                                etiqueta="Mostrar hasta (opcional)"
                                tipo="date"
                                valor={aviso.mostrarHasta ?? ''}
                                onCambio={(v) => cambiar(aviso.id, { mostrarHasta: v || undefined })}
                                ayuda="Después de ese día el aviso deja de salir solo. Vacío: sale hasta que lo ocultes."
                            />
                            <Casilla etiqueta="Visible en el sitio" marcada={aviso.visible} onCambio={(v) => cambiar(aviso.id, { visible: v })} />

                            <div className="flex flex-wrap gap-2 border-t border-va-linea dark:border-white/10 pt-3">
                                <button type="button" aria-expanded={abierta} onClick={() => setVistaPrevia(abierta ? null : aviso.id)} className={`${claseBoton} text-va-azul dark:text-sky-300 hover:bg-va-bruma dark:hover:bg-white/5`}>
                                    {abierta ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    {abierta ? 'Cerrar vista previa' : 'Ver cómo se ve'}
                                </button>
                                <button type="button" onClick={() => borrar(aviso)} className={`${claseBoton} text-va-senal dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40`}>
                                    <Trash2 className="w-4 h-4" />
                                    Borrar aviso
                                </button>
                            </div>
                            {abierta && (
                                <div className="-mx-4 rounded-2xl bg-va-arena dark:bg-va-noche py-2">
                                    <AvisoEditable aviso={aviso} />
                                </div>
                            )}
                        </article>
                    )
                })}
            </div>
            <BarraGuardar onGuardar={() => guardarSeccion('avisos', avisos)} />
        </main>
    )
}
