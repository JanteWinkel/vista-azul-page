'use client'

import React, { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'
import { ModeToggle } from '@/components/mode-toggle'
import { menuItems } from '@/lib/nav'

export default function Header() {
    const pathname = usePathname()
    const esInicio = pathname === '/'
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [haBajado, setHaBajado] = useState(false)

    // En la portada la barra empieza transparente sobre el hero y pasa a vidrio al bajar.
    useEffect(() => {
        if (!esInicio) return
        const alDesplazar = () => setHaBajado(window.scrollY > 60)
        alDesplazar()
        window.addEventListener('scroll', alDesplazar, { passive: true })
        return () => window.removeEventListener('scroll', alDesplazar)
    }, [esInicio])

    // Cierra el menú móvil al cambiar de página.
    useEffect(() => {
        setIsMenuOpen(false)
    }, [pathname])

    const transparente = esInicio && !haBajado && !isMenuOpen
    // Sobre la foto del hero el contorno azul no se ve: en ese estado el foco de teclado es blanco.
    const colorFoco = transparente ? 'focus-visible:outline-white' : 'focus-visible:outline-va-azul'
    const toggleMenu = () => setIsMenuOpen((abierto) => !abierto)

    return (
        <header
            className={`fixed top-0 w-full z-50 h-20 border-b transition-colors duration-300 ${transparente
                ? 'bg-transparent border-transparent text-white'
                : 'bg-va-arena/80 dark:bg-va-noche/80 backdrop-blur-md border-va-linea dark:border-white/10 text-va-tinta dark:text-white'
                }`}
        >
            <div className='max-w-5xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex justify-between items-center'>

                {/* Logo */}
                <Link
                    href="/"
                    className={`flex-shrink-0 rounded-xl focus-visible:outline focus-visible:outline-2 ${colorFoco} ${transparente ? 'bg-white/90 px-1.5' : 'dark:bg-white dark:px-1.5'}`}
                >
                    <Image
                        src={'/logo vista azul original.png'}
                        alt='Terrazas de Vista Azul'
                        width={100}
                        height={100}
                        className="w-16 h-12 md:w-20 md:h-14 object-contain"
                        priority
                    />
                </Link>

                {/* Navegación Desktop */}
                <nav className="hidden md:flex items-center gap-1">
                    {menuItems.map((item) => {
                        const isActive = pathname === item.href
                        const estilo = transparente
                            ? (isActive ? 'bg-white text-va-tinta' : 'text-white/90 hover:bg-white/15')
                            : (isActive
                                ? 'bg-va-azul text-white dark:bg-sky-300 dark:text-va-noche'
                                : 'text-va-tinta/80 dark:text-slate-300 hover:bg-va-bruma dark:hover:bg-white/10')
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={isActive ? 'page' : undefined}
                                className={`px-4 py-2 rounded-full text-[0.95rem] font-bold transition-colors focus-visible:outline focus-visible:outline-2 ${colorFoco} ${estilo}`}
                            >
                                {item.label}
                            </Link>
                        )
                    })}
                </nav>

                {/* Botones de acción */}
                <div className='flex gap-2 items-center'>
                    <ModeToggle />
                    <button
                        type="button"
                        className={`md:hidden grid place-items-center w-10 h-10 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 ${colorFoco} ${transparente ? 'hover:bg-white/15' : 'hover:bg-va-bruma dark:hover:bg-white/10'}`}
                        onClick={toggleMenu}
                        aria-expanded={isMenuOpen}
                        aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
                    >
                        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </div>

            {/* Menú Móvil a pantalla completa. Usa absolute y no fixed: el backdrop-blur de la barra
                convierte al header en el contenedor de los elementos fixed. */}
            {isMenuOpen && (
                <div className="absolute top-full inset-x-0 h-[calc(100svh-5rem)] overflow-y-auto bg-va-arena dark:bg-va-noche md:hidden">
                    <nav className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex flex-col">
                        {menuItems.map((item) => {
                            const isActive = pathname === item.href
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={toggleMenu}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={`py-4 border-b border-va-linea dark:border-white/10 font-display font-semibold text-4xl tracking-tight transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-va-azul ${isActive
                                        ? 'text-va-azul dark:text-sky-300'
                                        : 'text-va-tinta dark:text-white hover:text-va-azul dark:hover:text-sky-300'
                                        }`}
                                >
                                    {item.label}
                                </Link>
                            )
                        })}
                    </nav>
                </div>
            )}
        </header>
    )
}
