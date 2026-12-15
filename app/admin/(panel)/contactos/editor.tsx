'use client'

import { useState } from 'react'
import { BarraGuardar, Campo, EncabezadoEditor, ListaDeTextos, ListaEditable } from '@/components/admin/formulario'
import type { Contacto, Contactos } from '@/lib/contenido/esquemas'
import { guardarSeccion } from '../acciones'

const contactoNuevo = (): Contacto => ({ nombre: '', telefonos: [''], whatsapp: [], correos: [], notas: '' })

export default function EditorContactos({ inicial }: { inicial: Contactos }) {
    const [categorias, setCategorias] = useState(inicial.categorias)

    return (
        <main>
            <EncabezadoEditor
                titulo="Contactos"
                descripcion="WhatsApp con código de país y sin espacios, por ejemplo +584145631906. El primero de la lista es el que se usa en el botón."
            />
            <ListaEditable
                elementos={categorias}
                onCambio={setCategorias}
                nuevo={() => ({ categoria: '', contactos: [contactoNuevo()] })}
                etiquetaAgregar="Agregar categoría"
                titulo={(c, i) => c.categoria || `Categoría ${i + 1}`}
            >
                {(categoria, cambiar) => (
                    <>
                        <Campo etiqueta="Nombre de la categoría" valor={categoria.categoria} onCambio={(v) => cambiar({ ...categoria, categoria: v })} />
                        <ListaEditable
                            elementos={categoria.contactos}
                            onCambio={(contactos) => cambiar({ ...categoria, contactos })}
                            nuevo={contactoNuevo}
                            etiquetaAgregar="Agregar contacto"
                            titulo={(c, i) => c.nombre || `Contacto ${i + 1}`}
                        >
                            {(contacto, cambiarContacto) => (
                                <>
                                    <Campo etiqueta="Nombre" valor={contacto.nombre} onCambio={(v) => cambiarContacto({ ...contacto, nombre: v })} />
                                    <ListaDeTextos etiqueta="Teléfonos" valores={contacto.telefonos} onCambio={(telefonos) => cambiarContacto({ ...contacto, telefonos })} etiquetaAgregar="Agregar teléfono" inputMode="tel" tipo="tel" />
                                    <ListaDeTextos etiqueta="WhatsApp" valores={contacto.whatsapp} onCambio={(whatsapp) => cambiarContacto({ ...contacto, whatsapp })} etiquetaAgregar="Agregar WhatsApp" inputMode="tel" tipo="tel" />
                                    <ListaDeTextos etiqueta="Correos" valores={contacto.correos} onCambio={(correos) => cambiarContacto({ ...contacto, correos })} etiquetaAgregar="Agregar correo" inputMode="email" tipo="email" />
                                    <Campo etiqueta="Notas" valor={contacto.notas ?? ''} onCambio={(v) => cambiarContacto({ ...contacto, notas: v })} />
                                </>
                            )}
                        </ListaEditable>
                    </>
                )}
            </ListaEditable>
            <BarraGuardar onGuardar={() => guardarSeccion('contactos', { categorias })} />
        </main>
    )
}
