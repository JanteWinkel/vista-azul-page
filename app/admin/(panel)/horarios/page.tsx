import ErrorLectura from '@/components/admin/error-lectura'
import { leerParaPanel } from '@/lib/admin/leer-panel'
import EditorHorarios from './editor'

export default async function PaginaEditorHorarios() {
    const lectura = await leerParaPanel('horarios')
    return lectura.ok ? <EditorHorarios inicial={lectura.datos} /> : <ErrorLectura titulo="Horarios" />
}
