'use client'

import { useState } from 'react'
import { BarraGuardar, Campo, EncabezadoEditor } from '@/components/admin/formulario'
import { leerMonto } from '@/lib/admin/monto'
import type { Deuda } from '@/lib/contenido/esquemas'
import { guardarSeccion } from '../acciones'

const usd = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const comoTexto = (n: number) => n.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const AYUDA_MONTO = 'Escribe el monto con sus céntimos, por ejemplo 42.406,61 o 50.000,00'

export default function EditorDeuda({ inicial }: { inicial: Deuda }) {
    const [fecha, setFecha] = useState(inicial.fecha)
    const [primera, setPrimera] = useState(comoTexto(inicial.primeraEtapa))
    const [segunda, setSegunda] = useState(comoTexto(inicial.segundaEtapa))
    const montoPrimera = leerMonto(primera)
    const montoSegunda = leerMonto(segunda)
    const total = montoPrimera !== null && montoSegunda !== null ? montoPrimera + montoSegunda : null

    const guardar = async () => {
        if (montoPrimera === null || montoSegunda === null) return { ok: false as const, error: AYUDA_MONTO }
        return guardarSeccion('deuda', { fecha, primeraEtapa: montoPrimera, segundaEtapa: montoSegunda })
    }

    return (
        <main>
            <EncabezadoEditor titulo="Deuda general" descripcion="Se muestra en Finanzas. El total se calcula solo." />
            <div className="space-y-5">
                <Campo etiqueta="Fecha" valor={fecha} onCambio={setFecha} ayuda="Como se verá en el sitio, por ejemplo 10/07/2026" />
                <Campo etiqueta="Deuda primera etapa" valor={primera} onCambio={setPrimera} inputMode="decimal" error={montoPrimera === null ? AYUDA_MONTO : null} />
                <Campo etiqueta="Deuda segunda etapa" valor={segunda} onCambio={setSegunda} inputMode="decimal" error={montoSegunda === null ? AYUDA_MONTO : null} />
                <div className="rounded-3xl bg-va-bruma dark:bg-white/5 p-5">
                    <p className="text-sm text-va-piedra dark:text-slate-400">Deuda total</p>
                    <p className="mt-1 font-display font-semibold text-4xl tabular-nums text-va-senal dark:text-red-300">{total === null ? '—' : usd(total)}</p>
                </div>
            </div>
            <BarraGuardar onGuardar={guardar} />
        </main>
    )
}
