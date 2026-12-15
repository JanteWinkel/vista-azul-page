import ErrorLectura from '@/components/admin/error-lectura'
import { leerParaPanel } from '@/lib/admin/leer-panel'
import EditorContactos from './editor'

export default async function PaginaEditorContactos() {
    const lectura = await leerParaPanel('contactos')
    return lectura.ok ? <EditorContactos inicial={lectura.datos} /> : <ErrorLectura titulo="Contactos" />
}
