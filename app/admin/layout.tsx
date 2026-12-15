import type { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Panel de contenido · Terrazas de Vista Azul',
    robots: { index: false, follow: false },
}

export default function LayoutAdmin({ children }: { children: React.ReactNode }) {
    return <div className="min-h-[70vh] max-w-xl mx-auto px-4 pt-8 pb-32 font-legible text-va-tinta dark:text-white">{children}</div>
}
