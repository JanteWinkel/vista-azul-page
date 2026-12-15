"use client";

import { useState } from "react";
import BannerCalendario from "./banner_calendario";
import {
    Droplets,
    ClipboardList,
    ChevronDown,
    ChevronUp,
    Info,
} from "lucide-react";
import { PageIntro, SectionHeader, btnOutline, sectionWrap } from "@/components/va-ui";
import HojaCalendario from "./hoja_calendario";
import type { Eventos } from "@/lib/contenido/esquemas";
import { etiquetaDia, fechaLocal } from "@/lib/contenido/calendario";


const EventSchedule = ({ eventos }: { eventos: Eventos }) => {
    const [showHolidays, setShowHolidays] = useState(false);

    const toggleHolidays = () => {
        setShowHolidays(!showHolidays);
    };

    return (
        <div>
            <BannerCalendario />
            <div className="max-w-5xl px-4 sm:px-6 lg:px-8 mx-auto">
                {/* Introducción */}
                <PageIntro>
                    Mantente al tanto de los eventos y actividades importantes del condominio.
                    Aquí encontrarás los horarios de bombeo de agua, atención al cliente,
                    y las fechas feriadas y religiosas.
                </PageIntro>
            </div>

            {/* Eventos fijos */}
            <section className={sectionWrap}>
                <SectionHeader title="Eventos fijos" />

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                    {eventos.fijos.map((event, idx) => {
                        const Icon = event.titulo.includes("Bombeo") ? Droplets : ClipboardList;

                        return (
                            <article
                                key={idx}
                                className="rounded-[28px] border border-va-linea dark:border-white/10 bg-white dark:bg-va-marea p-6"
                            >
                                <h3 className="flex items-center gap-3 font-display font-bold text-xl text-slate-900 dark:text-white">
                                    <span className="grid place-items-center w-11 h-11 rounded-2xl bg-va-bruma dark:bg-white/5 flex-shrink-0">
                                        <Icon className="w-5 h-5 text-va-azul dark:text-sky-300" />
                                    </span>
                                    {event.titulo}
                                </h3>

                                <dl className="mt-5 space-y-3">
                                    <div>
                                        <dt className="text-sm text-slate-500 dark:text-slate-400">Días:</dt>
                                        <dd className="mt-1 flex flex-wrap gap-2">
                                            {event.dias.map((day) => (
                                                <span key={day} className="rounded-full bg-va-bruma dark:bg-white/5 px-3 py-1 text-sm font-bold text-slate-800 dark:text-slate-200">
                                                    {etiquetaDia(day, event.excluirFeriados)}
                                                </span>
                                            ))}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-sm text-slate-500 dark:text-slate-400">Horario:</dt>
                                        <dd className="font-display font-bold text-2xl md:text-3xl tracking-tight tabular-nums text-va-azul dark:text-sky-300">{event.horario}</dd>
                                    </div>
                                </dl>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* Feriados */}
            <section className={sectionWrap}>
                <SectionHeader title="Feriados" />

                {/* Nota informativa */}
                <p className="mt-6 flex items-start gap-3 rounded-[22px] bg-va-bruma dark:bg-white/5 p-5 text-slate-700 dark:text-slate-300 leading-relaxed">
                    <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-va-azul dark:text-sky-300" />
                    Mantente al tanto de los días feriados celebrados en el condominio. Durante estos días, no está permitido realizar trabajos de remodelación de casas para garantizar la tranquilidad y el descanso de todos.
                </p>

                {/* Botón */}
                <button onClick={toggleHolidays} aria-expanded={showHolidays} className={`${btnOutline} mt-5`}>
                    {showHolidays ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    {showHolidays ? "Ocultar fechas de feriados" : "Mostrar fechas de feriados"}
                </button>

                {/* Lista de feriados */}
                {showHolidays && (
                    <ul className="mt-5 grid gap-x-6 md:grid-cols-2 border-t border-va-linea dark:border-white/10">
                        {eventos.feriados.map((holiday, idx) => (
                            <li key={idx} className="flex items-center gap-4 py-3 border-b border-va-linea dark:border-white/10">
                                <HojaCalendario date={fechaLocal(holiday.fecha)} />
                                <div>
                                    <p className="font-bold text-slate-900 dark:text-white">{holiday.titulo}</p>
                                    <p className="text-sm text-slate-500 dark:text-slate-400 first-letter:uppercase">
                                        {fechaLocal(holiday.fecha).toLocaleDateString("es-ES", {
                                            weekday: "long",
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                        })}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
};

export default EventSchedule;
