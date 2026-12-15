import { leerContenido } from '@/lib/contenido/leer'
import EditorHorarios from './editor'

export default async function PaginaEditorHorarios() {
    return <EditorHorarios inicial={await leerContenido('horarios')} />
}
