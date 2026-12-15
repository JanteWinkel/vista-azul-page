import ErrorLectura from '@/components/admin/error-lectura'
import { leerParaPanel } from '@/lib/admin/leer-panel'
import EditorAvisos from './editor'

export default async function PaginaEditorAvisos() {
    const lectura = await leerParaPanel('avisos')
    return lectura.ok ? <EditorAvisos inicial={lectura.datos} /> : <ErrorLectura titulo="Avisos" />
}
