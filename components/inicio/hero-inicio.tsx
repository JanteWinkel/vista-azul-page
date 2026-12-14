import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowRight } from 'lucide-react'

/** Hero de la portada: foto del conjunto a pantalla completa con el título del sitio. */
export default function HeroInicio() {
    return (
        <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-va-tinta font-legible">
            <Image
                src="/fotos-carousel/vista_piscina_2.jpg"
                alt=""
                fill
                priority
                sizes="100vw"
                className="-z-10 object-cover"
                style={{ objectPosition: '50% 45%' }}
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-va-tinta via-va-tinta/45 to-va-tinta/15" aria-hidden="true"></div>
            {/* En pantallas anchas el texto queda sobre las casas: un velo lateral suave mantiene la legibilidad. */}
            <div className="absolute inset-0 -z-10 hidden md:block bg-gradient-to-r from-va-tinta/60 via-va-tinta/20 to-transparent" aria-hidden="true"></div>

            <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-14 md:pb-20 text-white">
                <p className="text-sm md:text-base text-white/80">Isla de Margarita · Villa Juana</p>
                <h1 className="mt-3 font-display font-semibold tracking-tight leading-[0.95] text-5xl sm:text-6xl md:text-8xl max-w-[12ch] text-balance">
                    Terrazas de Vista Azul
                </h1>
                <p className="mt-5 text-lg md:text-xl leading-relaxed text-white/85 max-w-[48ch]">
                    El portal de los propietarios: avisos, finanzas, normas y contactos del conjunto, en un solo lugar.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                    <a
                        href="#avisos"
                        className="inline-flex items-center gap-2 rounded-full bg-va-girasol text-va-tinta font-bold px-5 py-3 hover:bg-white motion-safe:hover:-translate-y-px transition-[color,background-color,transform] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        Avisos vigentes
                        <ArrowDown className="w-4 h-4" />
                    </a>
                    <Link
                        href="/finanzas"
                        className="inline-flex items-center gap-2 rounded-full border-2 border-white/70 text-white font-bold px-5 py-2.5 hover:bg-white hover:text-va-tinta motion-safe:hover:-translate-y-px transition-[color,background-color,transform] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                        Finanzas
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        </section>
    )
}
