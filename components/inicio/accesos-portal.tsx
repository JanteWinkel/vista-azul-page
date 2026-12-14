import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { menuItems } from '@/lib/nav'

/** Accesos a las secciones del portal, como índice editorial al final de la portada. */
export default function AccesosPortal() {
    const secciones = menuItems.filter((item) => item.href !== '/')

    return (
        <section className="max-w-5xl px-4 sm:px-6 lg:px-8 mx-auto py-16 font-legible">
            <h2 className="font-display font-semibold tracking-tight leading-[1] text-4xl md:text-6xl text-va-tinta dark:text-white">
                Portal de propietarios
            </h2>
            <ul className="mt-8 border-t border-va-linea dark:border-white/10">
                {secciones.map((item) => (
                    <li key={item.href} className="border-b border-va-linea dark:border-white/10">
                        <Link
                            href={item.href}
                            className="group flex items-center justify-between gap-4 py-5 md:py-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-va-azul"
                        >
                            <span className="font-display font-medium tracking-tight text-3xl md:text-5xl text-va-tinta dark:text-white group-hover:text-va-azul dark:group-hover:text-sky-300 transition-colors">
                                {item.label}
                            </span>
                            <ArrowUpRight className="w-6 h-6 md:w-8 md:h-8 flex-shrink-0 text-va-piedra dark:text-slate-400 group-hover:text-va-azul dark:group-hover:text-sky-300 motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1 transition-[color,transform] duration-200" />
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    )
}
