import Link from 'next/link'
import { Bell, CalendarDays, ChevronRight, Clock, Phone, Wallet } from 'lucide-react'
import { btnOutline } from '@/components/va-ui'
import { seccionesFaltantes } from '@/lib/contenido/guardar'
import { salir } from '../entrar/acciones'
import CargarDatosActuales from './cargar-datos-actuales'

const SECCIONES_PANEL = [
    { href: '/admin/deuda', titulo: 'Deuda general', detalle: 'Montos de cada etapa y fecha', Icono: Wallet },
    { href: '/admin/avisos', titulo: 'Avisos', detalle: 'Publicar, ocultar o borrar avisos de la portada', Icono: Bell },
    { href: '/admin/eventos', titulo: 'Eventos', detalle: 'Eventos fijos, feriados y fechas religiosas', Icono: CalendarDays },
    { href: '/admin/horarios', titulo: 'Horarios', detalle: 'Áreas sociales y horarios de trabajo', Icono: Clock },
    { href: '/admin/contactos', titulo: 'Contactos', detalle: 'Junta, administración, seguridad y emergencias', Icono: Phone },
]

export default async function PaginaPanel() {
    const faltantes = await seccionesFaltantes()
    return (
        <main>
            <div className="flex items-start justify-between gap-4">
                <h1 className="font-display font-semibold text-4xl tracking-tight">Panel de contenido</h1>
                <form action={salir}>
                    <button type="submit" className={`${btnOutline} text-sm`}>Salir</button>
                </form>
            </div>
            <p className="mt-2 text-va-piedra dark:text-slate-400">Elige qué quieres cambiar. Lo que guardes se ve en el sitio en alrededor de un minuto.</p>

            {faltantes.length > 0 && <CargarDatosActuales />}

            <ul className="mt-8 space-y-3">
                {SECCIONES_PANEL.map(({ href, titulo, detalle, Icono }) => (
                    <li key={href}>
                        <Link
                            href={href}
                            className="flex items-center gap-4 rounded-3xl border border-va-linea dark:border-white/10 bg-white dark:bg-va-marea p-5 min-h-20 hover:border-va-azul dark:hover:border-sky-300 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-va-azul"
                        >
                            <span className="grid place-items-center w-12 h-12 rounded-2xl bg-va-bruma dark:bg-white/5 flex-shrink-0">
                                <Icono className="w-6 h-6 text-va-azul dark:text-sky-300" />
                            </span>
                            <span className="flex-1">
                                <span className="block font-display font-semibold text-xl text-va-tinta dark:text-white">{titulo}</span>
                                <span className="block text-sm text-va-piedra dark:text-slate-400">{detalle}</span>
                            </span>
                            <ChevronRight className="w-5 h-5 text-va-piedra dark:text-slate-400" />
                        </Link>
                    </li>
                ))}
            </ul>
        </main>
    )
}
