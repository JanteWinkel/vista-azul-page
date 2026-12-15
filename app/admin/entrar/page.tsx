import { redirect } from 'next/navigation'
import { panelConfigurado } from '@/lib/admin/sesion'
import { haySesion } from '@/lib/admin/sesion-servidor'
import FormularioEntrar from './formulario'

export default function PaginaEntrar() {
    if (haySesion()) redirect('/admin')
    return (
        <main>
            <h1 className="font-display font-semibold text-4xl tracking-tight">Panel de contenido</h1>
            <p className="mt-3 text-va-piedra dark:text-slate-400">Escribe la clave para editar la información del sitio.</p>
            <FormularioEntrar configurado={panelConfigurado()} />
        </main>
    )
}
