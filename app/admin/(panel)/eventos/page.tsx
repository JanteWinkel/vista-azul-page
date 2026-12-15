import { leerContenido } from '@/lib/contenido/leer'
import EditorEventos from './editor'

export default async function PaginaEditorEventos() {
    return <EditorEventos inicial={await leerContenido('eventos')} />
}
