'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { btnPrimary } from '@/components/va-ui'
import { cargarDatosActuales } from './acciones'

/** Primera vez: copia al almacenamiento los datos que el sitio muestra hoy. */
export default function CargarDatosActuales() {
    const [cargando, setCargando] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()
    const cargar = async () => {
        setCargando(true)
        setError(null)
        const resultado = await cargarDatosActuales()
        setCargando(false)
        if (resultado.ok) router.refresh()
        else setError(resultado.error)
    }
    return (
        <div className="mt-6 rounded-3xl border-l-4 border-va-sol bg-va-bruma dark:bg-white/5 p-5">
            <p className="font-bold text-va-tinta dark:text-white">Todavía no cargaste los datos actuales</p>
            <p className="mt-1 text-sm text-va-piedra dark:text-slate-400">Hazlo una vez antes de editar: copia al almacenamiento lo que el sitio muestra hoy.</p>
            <button type="button" onClick={cargar} disabled={cargando} className={`${btnPrimary} mt-4 text-sm disabled:opacity-60`}>
                {cargando ? 'Cargando…' : 'Cargar datos actuales'}
            </button>
            {error && <p role="alert" className="mt-2 text-sm font-bold text-va-senal dark:text-red-300">{error}</p>}
        </div>
    )
}
