import ErrorLectura from '@/components/admin/error-lectura'
import { leerParaPanel } from '@/lib/admin/leer-panel'
import EditorEventos from './editor'

export default async function PaginaEditorEventos() {
    const lectura = await leerParaPanel('eventos')
    return lectura.ok ? <EditorEventos inicial={lectura.datos} /> : <ErrorLectura titulo="Eventos" />
}
