'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Revela su contenido con un fundido y un desplazamiento de 12 px cuando entra en pantalla, una sola vez.
 * - En el HTML del servidor (y sin JavaScript) el contenido siempre se ve: solo se oculta en el navegador.
 * - Lo que ya está en pantalla al cargar no se anima.
 * - Con "reducir movimiento" activado no se oculta ni se anima nada.
 */
export default function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
    const ref = useRef<HTMLDivElement>(null)
    const [oculto, setOculto] = useState(false)

    useEffect(() => {
        const elemento = ref.current
        if (!elemento || !('IntersectionObserver' in window)) return
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
        if (elemento.getBoundingClientRect().top < window.innerHeight) return

        setOculto(true)
        const observador = new IntersectionObserver(
            ([entrada]) => {
                if (entrada.isIntersecting) {
                    setOculto(false)
                    observador.disconnect()
                }
            },
            { rootMargin: '0px 0px -10% 0px' }
        )
        observador.observe(elemento)
        return () => observador.disconnect()
    }, [])

    return (
        <div
            ref={ref}
            data-reveal={oculto ? 'oculto' : 'visible'}
            className={`transition-[opacity,transform] duration-500 ease-out print:opacity-100 print:translate-y-0 ${oculto ? 'opacity-0 translate-y-3' : 'opacity-100 translate-y-0'} ${className}`}
        >
            {children}
        </div>
    )
}
