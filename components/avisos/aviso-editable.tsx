/* eslint-disable @next/next/no-img-element */
import { AlertTriangle, Bell, FileText, Info } from 'lucide-react'
import { btnOutline } from '@/components/va-ui'
import type { Aviso } from '@/lib/contenido/esquemas'
import { parrafos } from '@/lib/contenido/avisos'

const ESTILOS: Record<Aviso['tipo'], { regla: string; texto: string; etiqueta: string; Icono: typeof Info }> = {
    recordatorio: { regla: 'bg-va-sol', texto: 'text-orange-700 dark:text-orange-300', etiqueta: 'Recordatorio', Icono: Bell },
    sancion: { regla: 'bg-va-senal', texto: 'text-va-senal dark:text-red-300', etiqueta: 'Sanción', Icono: AlertTriangle },
    informativo: { regla: 'bg-va-azul dark:bg-sky-300', texto: 'text-va-azul dark:text-sky-300', etiqueta: 'Aviso', Icono: Info },
}

/** Aviso publicado desde el panel, con el formato fijo de los avisos del sitio. */
export default function AvisoEditable({ aviso }: { aviso: Aviso }) {
    const { regla, texto, etiqueta, Icono } = ESTILOS[aviso.tipo]
    return (
        <section className="max-w-5xl px-4 sm:px-6 lg:px-8 mx-auto py-6 font-legible">
            <article className="relative overflow-hidden rounded-[28px] bg-white dark:bg-va-marea border border-va-linea dark:border-white/10">
                <div className={`absolute inset-y-0 left-0 w-2 ${regla}`} aria-hidden="true"></div>
                <div className="p-6 pl-8 md:p-10 md:pl-12">
                    <p className={`flex items-center gap-2 text-sm font-bold ${texto}`}>
                        <Icono className="w-4 h-4" />
                        {etiqueta}
                    </p>
                    <h2 className="mt-2 font-display font-semibold tracking-tight leading-tight text-3xl md:text-5xl text-va-tinta dark:text-white">
                        {aviso.titulo}
                    </h2>
                    <p className="mt-2 text-sm text-va-piedra dark:text-slate-400">{aviso.fecha}</p>

                    <div className="mt-6 space-y-4 max-w-[65ch] text-lg leading-relaxed text-slate-700 dark:text-slate-300">
                        {parrafos(aviso.texto).map((parrafo, indice) => (
                            <p key={indice} className="whitespace-pre-line">{parrafo}</p>
                        ))}
                    </div>

                    {aviso.adjunto?.tipo === 'pdf' && (
                        <a href={aviso.adjunto.url} target="_blank" rel="noopener noreferrer" className={`${btnOutline} mt-6`}>
                            <FileText className="w-4 h-4" />
                            Abrir documento
                        </a>
                    )}
                    {aviso.adjunto?.tipo === 'foto' && (
                        <img
                            src={aviso.adjunto.url}
                            alt={aviso.titulo}
                            loading="lazy"
                            className="mt-6 w-full max-h-[520px] object-contain rounded-2xl border border-va-linea dark:border-white/10 bg-va-bruma dark:bg-white/5"
                        />
                    )}
                </div>
            </article>
        </section>
    )
}
