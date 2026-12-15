"use client";

import { FaWhatsapp } from "react-icons/fa";
import { MdEmail } from "react-icons/md";
import { Phone } from "lucide-react";

import type { Contactos } from "@/lib/contenido/esquemas";


const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;
const waHref = (wa: string) => `https://wa.me/${wa.replace(/\D/g, "")}`;

const Listado = ({ contactos }: { contactos: Contactos }) => {
    return (
        <div className="mt-10 md:columns-2 gap-4">
            {contactos.categorias.map((group, index) => (
                <section
                    key={index}
                    className="break-inside-avoid mb-4 rounded-[28px] border border-va-linea dark:border-white/10 bg-white dark:bg-va-marea p-6"
                >
                    <h2 className="font-display font-bold text-2xl leading-tight text-slate-900 dark:text-white">{group.categoria}</h2>
                    <ul className="mt-3 divide-y divide-va-linea dark:divide-white/10">
                        {group.contactos.map((contact, idx) => {
                            const phones = contact.telefonos;
                            const wa = contact.whatsapp[0];
                            const emails = contact.correos;
                            return (
                                <li key={idx} className="py-4 first:pt-2 last:pb-0">
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="font-bold text-slate-900 dark:text-white">{contact.nombre}</p>
                                        {wa && (
                                            <a
                                                href={waHref(wa)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                aria-label={`WhatsApp de ${contact.nombre}`}
                                                className="grid place-items-center w-9 h-9 rounded-full bg-[#25D366] text-white flex-shrink-0 hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
                                            >
                                                <FaWhatsapp className="text-lg" />
                                            </a>
                                        )}
                                    </div>

                                    {phones.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            <span className="sr-only">Teléfono:</span>
                                            {phones.map((phone, i) => (
                                                <a
                                                    key={i}
                                                    href={telHref(phone)}
                                                    className="inline-flex items-center gap-1.5 rounded-full bg-va-bruma dark:bg-white/5 px-3 py-1.5 text-sm font-bold tabular-nums text-va-azul dark:text-sky-300 hover:bg-va-linea dark:hover:bg-white/10 transition-colors"
                                                >
                                                    <Phone className="w-3.5 h-3.5" />
                                                    {phone}
                                                </a>
                                            ))}
                                        </div>
                                    )}

                                    {emails.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            <span className="sr-only">Correo:</span>
                                            {emails.map((email, i) => (
                                                <a
                                                    key={i}
                                                    href={`mailto:${email}`}
                                                    className="inline-flex items-center gap-1.5 text-sm font-bold text-va-azul dark:text-sky-300 hover:underline break-all"
                                                >
                                                    <MdEmail className="text-base flex-shrink-0" />
                                                    {email}
                                                </a>
                                            ))}
                                        </div>
                                    )}

                                    {contact.notas && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{contact.notas}</p>}
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ))}
        </div>
    );
};

export default Listado;
