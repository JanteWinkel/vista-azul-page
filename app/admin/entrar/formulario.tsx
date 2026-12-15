'use client'

import { useFormState, useFormStatus } from 'react-dom'
import { btnPrimary } from '@/components/va-ui'
import { entrar, type EstadoEntrar } from './acciones'

function BotonEntrar() {
    const { pending } = useFormStatus()
    return (
        <button type="submit" disabled={pending} className={`${btnPrimary} w-full text-lg disabled:opacity-60`}>
            {pending ? 'Entrando…' : 'Entrar'}
        </button>
    )
}

export default function FormularioEntrar({ configurado }: { configurado: boolean }) {
    const [estado, accion] = useFormState<EstadoEntrar, FormData>(entrar, { error: null })
    return (
        <form action={accion} className="mt-8 space-y-5">
            {!configurado && (
                <p className="rounded-2xl border-l-4 border-va-sol bg-va-bruma dark:bg-white/5 p-4">El panel no está configurado todavía.</p>
            )}
            <label className="block">
                <span className="block font-bold">Clave</span>
                <input
                    type="password"
                    name="clave"
                    required
                    autoComplete="current-password"
                    className="mt-2 w-full min-h-12 rounded-2xl border border-va-linea dark:border-white/15 bg-white dark:bg-va-marea px-4 text-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-va-azul"
                />
            </label>
            {estado.error && (
                <p role="alert" className="font-bold text-va-senal dark:text-red-300">{estado.error}</p>
            )}
            <BotonEntrar />
        </form>
    )
}
