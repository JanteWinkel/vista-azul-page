import { leerContenido } from '@/lib/contenido/leer'
import EditorAvisos from './editor'

export default async function PaginaEditorAvisos() {
    return <EditorAvisos inicial={await leerContenido('avisos')} />
}
