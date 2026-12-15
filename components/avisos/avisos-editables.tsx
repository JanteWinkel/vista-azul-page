import Reveal from '@/components/reveal'
import type { Aviso } from '@/lib/contenido/esquemas'
import AvisoEditable from './aviso-editable'

/** Avisos publicados desde el panel, ya filtrados y ordenados. */
export default function AvisosEditables({ avisos }: { avisos: Aviso[] }) {
    return (
        <>
            {avisos.map((aviso) => (
                <Reveal key={aviso.id}>
                    <AvisoEditable aviso={aviso} />
                </Reveal>
            ))}
        </>
    )
}
