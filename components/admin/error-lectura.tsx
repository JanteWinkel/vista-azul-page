import { EncabezadoEditor } from './formulario'

/** Se muestra en lugar del editor cuando no se pudieron leer los datos guardados. */
export default function ErrorLectura({ titulo }: { titulo: string }) {
    return (
        <main>
            <EncabezadoEditor titulo={titulo} />
            <div role="alert" className="rounded-3xl border-l-4 border-va-senal bg-va-bruma dark:bg-white/5 p-5">
                <p className="font-bold text-va-tinta dark:text-white">No se pudieron leer los datos guardados.</p>
                <p className="mt-1 text-va-piedra dark:text-slate-400">
                    Para no reemplazarlos por error, el editor no se abre. Recarga la página en un momento.
                </p>
            </div>
        </main>
    )
}
