import { leerContenido } from '@/lib/contenido/leer'
import EditorDeuda from './editor'

export default async function PaginaEditorDeuda() {
    return <EditorDeuda inicial={await leerContenido('deuda')} />
}
