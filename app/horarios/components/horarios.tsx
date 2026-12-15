/* eslint-disable @next/next/no-img-element */
import type { Horarios as DatosHorarios } from '@/lib/contenido/esquemas'

const Horarios = ({ horarios }: { horarios: DatosHorarios }) => {
    const conFoto = horarios.areas.filter((s) => s.foto);
    const sinFoto = horarios.areas.filter((s) => !s.foto);

    return (
        <div className="mt-10">
            {/* Áreas sociales con foto */}
            <div className="grid gap-4 md:grid-cols-2">
                {conFoto.map((schedule, index) => (
                    <article
                        key={index}
                        className="overflow-hidden rounded-[28px] border border-va-linea dark:border-white/10 bg-white dark:bg-va-marea flex flex-col"
                    >
                        <img
                            src={String(schedule.foto)}
                            alt={schedule.area}
                            className="w-full aspect-[16/9] object-cover"
                        />
                        <div className="p-6 flex flex-col flex-1">
                            <h2 className="font-display font-bold text-2xl text-slate-900 dark:text-white">{schedule.area}</h2>
                            {schedule.descripcion && (
                                <p className="mt-1 text-slate-600 dark:text-slate-400 leading-relaxed">
                                    {schedule.descripcion}
                                </p>
                            )}
                            <dl className="mt-auto pt-5 space-y-3">
                                {schedule.horarios.map((time, idx) => (
                                    <div key={idx}>
                                        <dt className="text-sm text-slate-500 dark:text-slate-400">{time.dia}</dt>
                                        <dd className="font-display font-bold text-2xl md:text-3xl tracking-tight tabular-nums text-va-azul dark:text-sky-300">{time.horas}</dd>
                                    </div>
                                ))}
                            </dl>
                            {schedule.cerrado.length > 0 && (
                                <p className="mt-4 self-start rounded-full bg-red-50 dark:bg-red-950/50 px-3.5 py-1.5 text-sm text-red-900 dark:text-red-100">
                                    <strong>Día de mantenimiento:</strong> {schedule.cerrado.join(", ")}
                                </p>
                            )}
                        </div>
                    </article>
                ))}
            </div>

            {/* Obras, materiales y música */}
            <ul className="mt-4 rounded-[28px] border border-va-linea dark:border-white/10 bg-white dark:bg-va-marea divide-y divide-va-linea dark:divide-white/10">
                {sinFoto.map((schedule, index) => (
                    <li key={index} className="p-6 grid gap-3 md:grid-cols-[1fr_auto] md:gap-10 md:items-center">
                        <div>
                            <h2 className="font-display font-bold text-xl text-slate-900 dark:text-white">{schedule.area}</h2>
                            {schedule.descripcion && (
                                <p className="mt-1 text-slate-600 dark:text-slate-400 leading-relaxed max-w-[60ch]">{schedule.descripcion}</p>
                            )}
                        </div>
                        <dl className="space-y-2 md:text-right">
                            {schedule.horarios.map((time, idx) => (
                                <div key={idx}>
                                    <dt className="text-sm text-slate-500 dark:text-slate-400">{time.dia}</dt>
                                    <dd className="font-bold text-lg tabular-nums text-va-azul dark:text-sky-300">{time.horas}</dd>
                                </div>
                            ))}
                        </dl>
                        {schedule.cerrado.length > 0 && (
                            <p className="text-sm text-red-700 dark:text-red-300">
                                <strong>Día de mantenimiento:</strong> {schedule.cerrado.join(", ")}
                            </p>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default Horarios;
