"use client";

import { useState } from 'react';
import {
    MapPin,
    Copy,
    Check,
    Navigation,
} from 'lucide-react';
import { btnOutline, btnPrimary } from '@/components/va-ui';

const DIRECCION_COMPLETA = "Urbanización Terrazas de Vista Azul, Sector Villa Juana, Parroquia Francisco Fajardo, Municipio García, Estado Nueva Esparta";

// Abre Google Maps buscando la dirección. Si se obtiene el enlace exacto de la entrada, reemplazar aquí.
const COMO_LLEGAR_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(DIRECCION_COMPLETA)}`;

const InfoUbicacion = () => {
    const [copied, setCopied] = useState(false);

    const datos = [
        { label: "Estado", value: "Nueva Esparta" },
        { label: "Municipio", value: "García" },
        { label: "Parroquia", value: "Francisco Fajardo" },
        { label: "Código Postal", value: "6301" },
    ];

    const copiarDireccion = () => {
        navigator.clipboard.writeText(DIRECCION_COMPLETA);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <section className="max-w-5xl px-4 sm:px-6 lg:px-8 mx-auto py-16 font-legible">

            {/* Encabezado */}
            <p className="flex items-center gap-2 text-sm text-va-azul dark:text-sky-300">
                <MapPin className="w-4 h-4" />
                Ubicación y datos de contacto
            </p>
            <h2 className="mt-2 font-display font-semibold tracking-tight leading-[1] text-4xl md:text-5xl text-va-tinta dark:text-white max-w-[18ch]">
                Residencias Terrazas de Vista Azul
            </h2>

            {/* Datos administrativos */}
            <dl className="mt-8 grid grid-cols-2 md:grid-cols-4 border-y border-va-linea dark:border-white/10">
                {datos.map((dato, i) => (
                    <div
                        key={dato.label}
                        className={`py-5 pr-4 ${i % 2 === 1 ? "pl-4 border-l" : ""} ${i >= 2 ? "border-t md:border-t-0" : ""} ${i === 2 ? "md:pl-4 md:border-l" : ""} border-va-linea dark:border-white/10`}
                    >
                        <dt className="text-sm text-slate-500 dark:text-slate-400">{dato.label}</dt>
                        <dd className="mt-1 font-display font-semibold text-xl md:text-2xl text-va-tinta dark:text-white leading-tight">{dato.value}</dd>
                    </div>
                ))}
                <div className="col-span-2 md:col-span-4 py-5 border-t border-va-linea dark:border-white/10">
                    <dt className="text-sm text-slate-500 dark:text-slate-400">Sector / Urbanización</dt>
                    <dd className="mt-1 font-display font-semibold text-xl md:text-2xl text-va-tinta dark:text-white leading-tight">Villa Juana - Terrazas de Vista Azul</dd>
                </div>
            </dl>

            {/* Dirección para documentos */}
            <div className="mt-6 rounded-[28px] bg-va-bruma dark:bg-white/5 p-6 md:p-8">
                <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Dirección completa para documentos</p>
                        <p className="mt-2 font-display text-xl md:text-2xl leading-snug text-va-tinta dark:text-white max-w-[48ch]">
                            {DIRECCION_COMPLETA}
                        </p>
                    </div>
                    <div className="self-start md:self-auto flex flex-wrap gap-2 flex-shrink-0">
                        <button onClick={copiarDireccion} className={`${btnPrimary} text-sm`}>
                            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                            {copied ? "¡Copiada!" : "Copiar dirección"}
                        </button>
                        <a href={COMO_LLEGAR_URL} target="_blank" rel="noopener noreferrer" className={`${btnOutline} text-sm`}>
                            <Navigation className="w-4 h-4" />
                            Cómo llegar
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default InfoUbicacion;
