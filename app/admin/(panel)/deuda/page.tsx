import ErrorLectura from '@/components/admin/error-lectura'
import { leerParaPanel } from '@/lib/admin/leer-panel'
import EditorDeuda from './editor'

export default async function PaginaEditorDeuda() {
    const lectura = await leerParaPanel('deuda')
    return lectura.ok ? <EditorDeuda inicial={lectura.datos} /> : <ErrorLectura titulo="Deuda general" />
}
