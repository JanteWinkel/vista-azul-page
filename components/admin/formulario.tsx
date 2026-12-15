'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowDown, ArrowLeft, ArrowUp, Check, Plus, Trash2 } from 'lucide-react'
import { btnPrimary } from '@/components/va-ui'
import type { ResultadoGuardar } from '@/lib/contenido/guardar'

const claseCampo =
    'mt-1.5 w-full min-h-12 rounded-2xl border border-va-linea dark:border-white/15 bg-white dark:bg-va-noche px-4 py-3 text-base text-va-tinta dark:text-white placeholder:text-va-piedra/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-va-azul dark:focus-visible:outline-sky-300'

const claseBotonChico =
    'inline-flex items-center gap-1.5 min-h-11 rounded-full px-3.5 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-va-azul disabled:opacity-40'

/** Título de cada editor, con el regreso al inicio del panel. */
export function EncabezadoEditor({ titulo, descripcion }: { titulo: string; descripcion?: ReactNode }) {
    return (
        <header className="mb-8">
            <Link href="/admin" className="inline-flex items-center gap-1.5 min-h-11 text-sm font-bold text-va-azul dark:text-sky-300">
                <ArrowLeft className="w-4 h-4" />
                Panel
            </Link>
            <h1 className="mt-2 font-display font-semibold text-4xl tracking-tight text-va-tinta dark:text-white">{titulo}</h1>
            {descripcion && <p className="mt-2 text-va-piedra dark:text-slate-400">{descripcion}</p>}
        </header>
    )
}

type PropsCampo = {
    etiqueta: string
    valor: string
    onCambio: (valor: string) => void
    multilinea?: boolean
    tipo?: 'text' | 'date' | 'email' | 'tel'
    inputMode?: 'text' | 'decimal' | 'tel' | 'email'
    ayuda?: ReactNode
    error?: string | null
    placeholder?: string
}

/** Campo de texto grande, cómodo en el teléfono. */
export function Campo({ etiqueta, valor, onCambio, multilinea, tipo = 'text', inputMode, ayuda, error, placeholder }: PropsCampo) {
    return (
        <label className="block">
            <span className="block font-bold text-va-tinta dark:text-white">{etiqueta}</span>
            {multilinea ? (
                <textarea value={valor} onChange={(e) => onCambio(e.target.value)} rows={6} placeholder={placeholder} className={`${claseCampo} leading-relaxed`} />
            ) : (
                <input type={tipo} inputMode={inputMode} value={valor} onChange={(e) => onCambio(e.target.value)} placeholder={placeholder} className={claseCampo} />
            )}
            {ayuda && !error && <span className="mt-1 block text-sm text-va-piedra dark:text-slate-400">{ayuda}</span>}
            {error && <span className="mt-1 block text-sm font-bold text-va-senal dark:text-red-300">{error}</span>}
        </label>
    )
}

/** Casilla de verificación grande. */
export function Casilla({ etiqueta, marcada, onCambio }: { etiqueta: string; marcada: boolean; onCambio: (marcada: boolean) => void }) {
    return (
        <label className="flex items-center gap-3 min-h-11 font-bold text-va-tinta dark:text-white">
            <input type="checkbox" checked={marcada} onChange={(e) => onCambio(e.target.checked)} className="w-6 h-6 accent-va-azul" />
            {etiqueta}
        </label>
    )
}

type PropsLista<T> = {
    elementos: T[]
    onCambio: (elementos: T[]) => void
    nuevo: () => T
    etiquetaAgregar: string
    titulo?: (elemento: T, indice: number) => string
    agregarAlInicio?: boolean
    children: (elemento: T, cambiar: (nuevo: T) => void, indice: number) => ReactNode
}

/** Lista de elementos con Agregar, Quitar, Subir y Bajar (sin arrastrar, para el teléfono). */
export function ListaEditable<T>({ elementos, onCambio, nuevo, etiquetaAgregar, titulo, agregarAlInicio, children }: PropsLista<T>) {
    const cambiarEn = (indice: number, valor: T) => onCambio(elementos.map((e, i) => (i === indice ? valor : e)))
    const quitar = (indice: number) => onCambio(elementos.filter((_, i) => i !== indice))
    const mover = (indice: number, paso: -1 | 1) => {
        const copia = [...elementos]
        ;[copia[indice], copia[indice + paso]] = [copia[indice + paso], copia[indice]]
        onCambio(copia)
    }
    const botonAgregar = (
        <button
            type="button"
            onClick={() => onCambio(agregarAlInicio ? [nuevo(), ...elementos] : [...elementos, nuevo()])}
            className={`${claseBotonChico} border-2 border-dashed border-va-azul/50 dark:border-sky-300/50 text-va-azul dark:text-sky-300 hover:bg-va-bruma dark:hover:bg-white/5`}
        >
            <Plus className="w-4 h-4" />
            {etiquetaAgregar}
        </button>
    )
    return (
        <div className="space-y-3">
            {agregarAlInicio && botonAgregar}
            {elementos.map((elemento, indice) => (
                <div key={indice} className="rounded-3xl border border-va-linea dark:border-white/10 bg-white dark:bg-va-marea p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-display font-semibold text-lg text-va-tinta dark:text-white">{titulo ? titulo(elemento, indice) : `${indice + 1}`}</p>
                        <div className="flex gap-1">
                            <button type="button" aria-label="Subir" disabled={indice === 0} onClick={() => mover(indice, -1)} className={`${claseBotonChico} text-va-tinta dark:text-white hover:bg-va-bruma dark:hover:bg-white/10`}>
                                <ArrowUp className="w-4 h-4" />
                            </button>
                            <button type="button" aria-label="Bajar" disabled={indice === elementos.length - 1} onClick={() => mover(indice, 1)} className={`${claseBotonChico} text-va-tinta dark:text-white hover:bg-va-bruma dark:hover:bg-white/10`}>
                                <ArrowDown className="w-4 h-4" />
                            </button>
                            <button type="button" onClick={() => quitar(indice)} className={`${claseBotonChico} text-va-senal dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40`}>
                                <Trash2 className="w-4 h-4" />
                                Quitar
                            </button>
                        </div>
                    </div>
                    {children(elemento, (valor) => cambiarEn(indice, valor), indice)}
                </div>
            ))}
            {!agregarAlInicio && botonAgregar}
        </div>
    )
}

/** Lista simple de textos (teléfonos, correos, días cerrados). */
export function ListaDeTextos({ etiqueta, valores, onCambio, etiquetaAgregar, inputMode, tipo }: {
    etiqueta: string
    valores: string[]
    onCambio: (valores: string[]) => void
    etiquetaAgregar: string
    inputMode?: 'text' | 'tel' | 'email'
    tipo?: 'text' | 'tel' | 'email'
}) {
    return (
        <fieldset>
            <legend className="font-bold text-va-tinta dark:text-white">{etiqueta}</legend>
            <div className="mt-1.5 space-y-2">
                {valores.map((valor, indice) => (
                    <div key={indice} className="flex gap-2">
                        <input
                            type={tipo ?? 'text'}
                            inputMode={inputMode}
                            value={valor}
                            aria-label={`${etiqueta} ${indice + 1}`}
                            onChange={(e) => onCambio(valores.map((v, i) => (i === indice ? e.target.value : v)))}
                            className={`${claseCampo} mt-0`}
                        />
                        <button
                            type="button"
                            aria-label={`Quitar ${etiqueta.toLowerCase()} ${indice + 1}`}
                            onClick={() => onCambio(valores.filter((_, i) => i !== indice))}
                            className={`${claseBotonChico} text-va-senal dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40`}
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                ))}
                <button type="button" onClick={() => onCambio([...valores, ''])} className={`${claseBotonChico} text-va-azul dark:text-sky-300 hover:bg-va-bruma dark:hover:bg-white/5`}>
                    <Plus className="w-4 h-4" />
                    {etiquetaAgregar}
                </button>
            </div>
        </fieldset>
    )
}

type Estado = { tipo: 'listo' } | { tipo: 'guardando' } | { tipo: 'guardado' } | { tipo: 'error'; mensaje: string }

/** Botón "Guardar" fijo abajo, con el resultado en palabras claras. */
export function BarraGuardar({ onGuardar }: { onGuardar: () => Promise<ResultadoGuardar> }) {
    const [estado, setEstado] = useState<Estado>({ tipo: 'listo' })
    const router = useRouter()

    const guardar = async () => {
        setEstado({ tipo: 'guardando' })
        try {
            const resultado = await onGuardar()
            if (resultado.ok) {
                setEstado({ tipo: 'guardado' })
                router.refresh()
            } else {
                setEstado({ tipo: 'error', mensaje: resultado.error })
            }
        } catch {
            setEstado({ tipo: 'error', mensaje: 'No se pudo guardar. Revisa tu conexión e intenta de nuevo.' })
        }
    }

    return (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-va-linea dark:border-white/10 bg-va-arena/95 dark:bg-va-noche/95 backdrop-blur-md">
            <div className="max-w-xl mx-auto px-4 py-3 flex items-center gap-3">
                <p role="status" aria-live="polite" className="flex-1 text-sm">
                    {estado.tipo === 'guardado' && (
                        <span className="inline-flex items-center gap-1.5 font-bold text-green-700 dark:text-green-300">
                            <Check className="w-4 h-4" />
                            Guardado. El sitio se actualiza en un momento.
                        </span>
                    )}
                    {estado.tipo === 'error' && <span className="font-bold text-va-senal dark:text-red-300">{estado.mensaje}</span>}
                </p>
                <button type="button" onClick={guardar} disabled={estado.tipo === 'guardando'} className={`${btnPrimary} disabled:opacity-60`}>
                    {estado.tipo === 'guardando' ? 'Guardando…' : 'Guardar'}
                </button>
            </div>
        </div>
    )
}
