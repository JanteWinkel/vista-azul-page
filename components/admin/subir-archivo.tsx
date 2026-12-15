'use client'

import { useEffect, useRef, useState } from 'react'
import { upload } from '@vercel/blob/client'
import { Upload } from 'lucide-react'
import { btnOutline } from '@/components/va-ui'
import { nombreSeguro, TAMANO_MAXIMO } from '@/lib/admin/subida'

export type ArchivoSubido = { url: string; nombre: string; tipo: 'pdf' | 'foto' }

const ACEPTA = {
    adjuntos: 'application/pdf,image/jpeg,image/png,image/webp',
    fotos: 'image/jpeg,image/png,image/webp',
}

/** Sube un PDF o una foto desde el teléfono directo a Vercel Blob. */
export default function SubirArchivo({ carpeta, etiqueta, onSubido }: {
    carpeta: 'adjuntos' | 'fotos'
    etiqueta: string
    onSubido: (archivo: ArchivoSubido) => void
}) {
    const entrada = useRef<HTMLInputElement>(null)
    const [subiendo, setSubiendo] = useState(false)
    const [error, setError] = useState<string | null>(null)
    // La subida tarda: al terminar hay que avisar con el onSubido del render más reciente, no con el del
    // momento en que se eligió el archivo, o se perderían los cambios hechos mientras tanto.
    const alSubir = useRef(onSubido)
    useEffect(() => {
        alSubir.current = onSubido
    })

    const alElegir = async (archivo: File | undefined) => {
        if (!archivo) return
        setError(null)
        if (archivo.size > TAMANO_MAXIMO) {
            setError('El archivo pesa más de 10 MB. Elige uno más liviano.')
            return
        }
        setSubiendo(true)
        try {
            const resultado = await upload(`${carpeta}/${nombreSeguro(archivo.name)}`, archivo, {
                access: 'public',
                handleUploadUrl: '/api/admin/subir',
            })
            alSubir.current({ url: resultado.url, nombre: archivo.name, tipo: archivo.type === 'application/pdf' ? 'pdf' : 'foto' })
        } catch (e) {
            setError(e instanceof Error && e.message ? e.message : 'No se pudo subir el archivo. Intenta de nuevo.')
        } finally {
            setSubiendo(false)
            if (entrada.current) entrada.current.value = ''
        }
    }

    return (
        <div>
            <input ref={entrada} type="file" accept={ACEPTA[carpeta]} className="sr-only" tabIndex={-1} onChange={(e) => alElegir(e.target.files?.[0])} />
            <button type="button" disabled={subiendo} onClick={() => entrada.current?.click()} className={`${btnOutline} text-sm disabled:opacity-60`}>
                <Upload className="w-4 h-4" />
                {subiendo ? 'Subiendo…' : etiqueta}
            </button>
            {error && <p role="alert" className="mt-2 text-sm font-bold text-va-senal dark:text-red-300">{error}</p>}
        </div>
    )
}
