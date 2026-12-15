import { handleUpload, type HandleUploadBody } from '@vercel/blob/client'
import { NextResponse } from 'next/server'
import { haySesion } from '@/lib/admin/sesion-servidor'
import { rutaDeSubidaValida, TAMANO_MAXIMO, TIPOS_PERMITIDOS } from '@/lib/admin/subida'

/**
 * Entrega al navegador un permiso de subida directa a Vercel Blob (así los archivos no pasan por el
 * límite de tamaño de las Server Actions). Solo con sesión del panel y solo a adjuntos/ o fotos/.
 */
export async function POST(request: Request): Promise<NextResponse> {
    const body = (await request.json()) as HandleUploadBody
    try {
        const respuesta = await handleUpload({
            body,
            request,
            onBeforeGenerateToken: async (pathname) => {
                if (!haySesion()) throw new Error('Tu sesión venció. Vuelve a entrar.')
                if (!rutaDeSubidaValida(pathname)) throw new Error('Tipo de archivo no permitido.')
                return { allowedContentTypes: TIPOS_PERMITIDOS, maximumSizeInBytes: TAMANO_MAXIMO, addRandomSuffix: true }
            },
            // Vercel Blob avisa aquí cuando termina la subida; el panel ya guarda la URL por su cuenta.
            onUploadCompleted: async () => {},
        })
        return NextResponse.json(respuesta)
    } catch (error) {
        return NextResponse.json({ error: error instanceof Error ? error.message : 'No se pudo subir el archivo.' }, { status: 400 })
    }
}
