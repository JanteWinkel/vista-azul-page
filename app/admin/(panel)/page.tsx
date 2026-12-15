import { btnOutline } from '@/components/va-ui'
import { salir } from '../entrar/acciones'

export default function PaginaPanel() {
    return (
        <main>
            <div className="flex items-start justify-between gap-4">
                <h1 className="font-display font-semibold text-4xl tracking-tight">Panel de contenido</h1>
                <form action={salir}>
                    <button type="submit" className={`${btnOutline} text-sm`}>Salir</button>
                </form>
            </div>
        </main>
    )
}
