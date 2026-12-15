import { leerContenido } from '@/lib/contenido/leer'
import EditorContactos from './editor'

export default async function PaginaEditorContactos() {
    return <EditorContactos inicial={await leerContenido('contactos')} />
}
