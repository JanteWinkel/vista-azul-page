"use client";

import { useState } from "react";
import "react-calendar/dist/Calendar.css";
import "./calendar.css";
import dynamic from "next/dynamic";
import type { Eventos } from "@/lib/contenido/esquemas";
import { COLOR_FERIADO, COLOR_RELIGIOSA, colorEvento, eventosDelDia } from "@/lib/contenido/calendario";
import { Calendar as CalendarIcon, Droplets, Users, PartyPopper, Church, Bell, CalendarX } from "lucide-react";

const Calendar = dynamic(() => import("react-calendar"), { ssr: false });

// 👈 Tipo manual para el tileContent de react-calendar
type TileContentArgs = {
  activeStartDate: Date;
  date: Date;
  view: "month" | "year" | "decade" | "century";
};

const Calendario = ({ eventos }: { eventos: Eventos }) => {
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());

  // 👈 Tipo explícito para el parámetro
  const getTileContent = ({ date }: TileContentArgs) => {
    const { fijos, feriados } = eventosDelDia(date, eventos);
    const colors = [...fijos.map((e) => e.color), ...feriados.map((e) => e.color)];

    return (
      <div className="flex justify-center gap-0.5 h-2 mt-1">
        {colors.map((color, index) => (
          <span key={index} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }}></span>
        ))}
      </div>
    );
  };

  const { fijos: selectedRecurring, feriados: selectedHolidays } = selectedDate
    ? eventosDelDia(selectedDate, eventos)
    : { fijos: [], feriados: [] };
  const hasEvents = selectedRecurring.length > 0 || selectedHolidays.length > 0;

  const leyenda = [
    ...eventos.fijos.map((evento, indice) => ({
      color: colorEvento(indice),
      icon: evento.titulo.includes("Bombeo") ? Droplets : Users,
      label: evento.titulo,
    })),
    { color: COLOR_FERIADO, icon: PartyPopper, label: "Feriados" },
    { color: COLOR_RELIGIOSA, icon: Church, label: "Eventos religiosos" },
    { color: "#B42318", icon: Bell, label: "Convocatorias" },
  ];

  return (
    <section className="max-w-5xl px-4 sm:px-6 lg:px-8 mx-auto py-10">
      <div className="rounded-[28px] border border-va-linea dark:border-white/10 bg-white dark:bg-va-marea p-6 md:p-10 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="flex items-center gap-3 font-display font-extrabold text-3xl md:text-4xl tracking-tight leading-tight text-slate-900 dark:text-white [font-stretch:88%]">
            <CalendarIcon className="w-7 h-7 text-va-azul dark:text-sky-300 flex-shrink-0" />
            ¡Calendario de eventos!
          </h2>

          {/* Leyenda */}
          <p className="mt-6 text-sm font-bold text-slate-700 dark:text-slate-300">En este calendario:</p>
          <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            {leyenda.map(({ color, icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: color }}></span>
                <Icon className="w-4 h-4" style={{ color }} />
                {label}
              </li>
            ))}
          </ul>

          <p className="mt-6 text-sm font-bold text-slate-700 dark:text-slate-300">Para más detalles:</p>
          <p className="text-sm text-slate-600 dark:text-slate-400">Selecciona un día con eventos en el calendario.</p>

          {selectedDate && (
            <div className="mt-4 rounded-[22px] bg-va-bruma dark:bg-white/5 p-5" aria-live="polite">
              <h3 className="flex items-center gap-2 font-display font-bold text-lg text-slate-900 dark:text-white">
                <CalendarIcon className="w-5 h-5 text-va-azul dark:text-sky-300" />
                Eventos para {selectedDate.toLocaleDateString()}:
              </h3>

              {!hasEvents ? (
                <p className="mt-2 flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
                  <CalendarX className="w-4 h-4 flex-shrink-0" />
                  No hay eventos para este día
                </p>
              ) : (
                <ul className="mt-2 space-y-1.5">
                  {selectedRecurring.map((event, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <span className="mt-1.5 w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: event.color }}></span>
                      <span><strong className="text-slate-900 dark:text-white">{event.titulo}:</strong> {event.horario}</span>
                    </li>
                  ))}
                  {selectedHolidays.map((event, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <span className="mt-1.5 w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: event.color }}></span>
                      <strong className="text-slate-900 dark:text-white">{event.titulo}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <div>
          <Calendar
            locale="es"
            onChange={(date: unknown) => setSelectedDate(date instanceof Date ? date : null)}
            value={selectedDate}
            tileContent={getTileContent}
            showNeighboringMonth={false}
          />
        </div>
      </div>
    </section>
  )
}
export default Calendario;
