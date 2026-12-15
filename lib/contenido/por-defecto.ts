import type { Contenido } from './esquemas'

/**
 * Datos que el sitio muestra si una sección todavía no está en Vercel Blob o no se puede leer.
 * Son los datos que estaban escritos en los componentes antes del panel de edición.
 */
export const POR_DEFECTO: Contenido = {
    deuda: {
        "fecha": "10/07/2026",
        "primeraEtapa": 42406.61,
        "segundaEtapa": 16445.95
    },
    avisos: [],
    eventos: {
        "fijos": [
            {
                "titulo": "Bombeo de agua a los TH",
                "dias": [
                    "lunes",
                    "miercoles",
                    "viernes"
                ],
                "horario": "6:00 PM - 9:00 PM",
                "excluirFeriados": false
            },
            {
                "titulo": "Atención a propietarios en oficina",
                "dias": [
                    "jueves"
                ],
                "horario": "04:00 PM - 07:00 PM",
                "excluirFeriados": true
            }
        ],
        "feriados": [
            {
                "fecha": "2026-01-01",
                "titulo": "Año Nuevo"
            },
            {
                "fecha": "2026-02-16",
                "titulo": "Lunes de Carnaval"
            },
            {
                "fecha": "2026-02-17",
                "titulo": "Martes de Carnaval"
            },
            {
                "fecha": "2026-03-29",
                "titulo": "Domingo de Ramos"
            },
            {
                "fecha": "2026-04-02",
                "titulo": "Jueves Santo"
            },
            {
                "fecha": "2026-04-03",
                "titulo": "Viernes Santo"
            },
            {
                "fecha": "2026-04-19",
                "titulo": "Declaración de la Independencia"
            },
            {
                "fecha": "2026-04-05",
                "titulo": "Domingo de Pascua"
            },
            {
                "fecha": "2026-05-01",
                "titulo": "Día del Trabajo"
            },
            {
                "fecha": "2026-05-04",
                "titulo": "Movimiento Independentista de Margarita"
            },
            {
                "fecha": "2026-06-24",
                "titulo": "Batalla de Carabobo"
            },
            {
                "fecha": "2026-07-05",
                "titulo": "Día de la Independencia"
            },
            {
                "fecha": "2026-07-24",
                "titulo": "Natalicio de Simón Bolívar"
            },
            {
                "fecha": "2026-07-31",
                "titulo": "Conmemoración de la Batalla de Matasiete"
            },
            {
                "fecha": "2026-09-08",
                "titulo": "Día de la Virgen del Valle"
            },
            {
                "fecha": "2026-12-25",
                "titulo": "Navidad"
            }
        ],
        "religiosas": [
            {
                "fecha": "2026-03-25",
                "titulo": "Solemnidad de la anunciación",
                "nota": "Rosario: Sábado 28 de febrero. Hora: 07:00 p.m."
            },
            {
                "fecha": "2026-03-21",
                "titulo": "Vía Crucis",
                "nota": "Hora: 06:30 p.m."
            },
            {
                "fecha": "2026-05-31",
                "titulo": "Visitación de la virgen María",
                "nota": "Rosario: Sábado 30 de mayo. Hora: 07:00 p.m."
            },
            {
                "fecha": "2026-08-15",
                "titulo": "Asunción de María a los cielos",
                "nota": "Rosario: Sábado 30 de agosto. Hora: 07:00 p.m."
            },
            {
                "fecha": "2026-09-08",
                "titulo": "Natividad de la Virgen del Valle",
                "nota": "Rosario: Sábado 5 de septiembre. Hora: 07:00 p.m."
            },
            {
                "fecha": "2026-12-08",
                "titulo": "Inmaculada Concepción",
                "nota": "Rosario: Sábado 5 de diciembre. Hora: 07:00"
            }
        ]
    },
    horarios: {
        "areas": [
            {
                "area": "Piscina",
                "descripcion": "Uso exclusivo para residentes y sus invitados. Recordatorio: Hay un máximo de 4 usuarios por TH.",
                "foto": "/fotos-accesos-directos/foto_piscina_1.jpg",
                "horarios": [
                    {
                        "dia": "Martes a Domingos",
                        "horas": "9:00 AM - 7:00 PM"
                    }
                ],
                "cerrado": [
                    "Lunes"
                ]
            },
            {
                "area": "Cancha",
                "descripcion": "Uso exclusivo para residentes y sus invitados. Recordatorio: Hay un máximo de 4 usuarios por TH.",
                "foto": "/fotos-accesos-directos/foto_cancha_1.jpg",
                "horarios": [
                    {
                        "dia": "Lunes a Domingo",
                        "horas": "9:00 AM - 10:00 PM"
                    }
                ],
                "cerrado": []
            },
            {
                "area": "Caney de Eventos",
                "descripcion": "Reservación previa requerida para fiestas.",
                "foto": "/fotos-accesos-directos/foto_caney_1.jpg",
                "horarios": [
                    {
                        "dia": "Lunes a Domingo",
                        "horas": "9:00 AM - 10:00 PM"
                    }
                ],
                "cerrado": []
            },
            {
                "area": "Parque Infantil",
                "descripcion": "Uso exclusivo para niños pequeños, siempre bajo la supervisión de sus padres o responsables.",
                "foto": "/fotos-accesos-directos/foto_parque_1.jpg",
                "horarios": [
                    {
                        "dia": "Lunes a Domingo",
                        "horas": "8:00 AM - 10:00 PM"
                    }
                ],
                "cerrado": []
            },
            {
                "area": "Horario Laboral",
                "descripcion": "Remodelaciones y trabajos pesados en los TH.",
                "horarios": [
                    {
                        "dia": "Lunes a Viernes",
                        "horas": "8:00 AM - 12:00 PM, 1:00 PM - 5:00 PM"
                    }
                ],
                "cerrado": []
            },
            {
                "area": "Ingreso de Materiales",
                "descripcion": "Ingreso de camiones con carga liviana, como materiales de construcción menores o suministros generales.",
                "horarios": [
                    {
                        "dia": "Lunes a Viernes",
                        "horas": "8:00 AM - 12:00 PM, 1:00 PM - 5:00 PM"
                    }
                ],
                "cerrado": []
            },
            {
                "area": "Ingreso de Materiales (Descarga)",
                "descripcion": "Ingreso de camiones con carga pesada, como arena y materiales grandes, para mantenimiento o construcción.",
                "horarios": [
                    {
                        "dia": "Lunes a Viernes",
                        "horas": "8:00 AM - 12:00 PM"
                    }
                ],
                "cerrado": []
            },
            {
                "area": "Música",
                "descripcion": "Volumen moderado y respetando las normas. Aplica también a la música escuchada en cada TH.",
                "horarios": [
                    {
                        "dia": "Lunes a Domingo",
                        "horas": "10:00 AM - 12:00 PM"
                    }
                ],
                "cerrado": []
            }
        ]
    },
    contactos: {
        "categorias": [
            {
                "categoria": "Junta de Condominio",
                "contactos": [
                    {
                        "nombre": "Condominio Terrazas de Vista Azul",
                        "telefonos": [],
                        "whatsapp": [],
                        "correos": [
                            "terrazasvistaazul@gmail.com"
                        ],
                        "notas": "Horario de atención: Lunes a Viernes, 9:00 AM - 3:00 PM"
                    },
                    {
                        "nombre": "Jan te Winkel",
                        "telefonos": [
                            "(0414) 563.19.06"
                        ],
                        "whatsapp": [
                            "+584145631906"
                        ],
                        "correos": []
                    },
                    {
                        "nombre": "Wilmer Valerio",
                        "telefonos": [
                            "(0426) 586.64.14"
                        ],
                        "whatsapp": [
                            "+584265866414"
                        ],
                        "correos": []
                    },
                    {
                        "nombre": "Freddy López",
                        "telefonos": [
                            "(0416) 696.05.28"
                        ],
                        "whatsapp": [
                            "+584166960528"
                        ],
                        "correos": []
                    }
                ]
            },
            {
                "categoria": "Administración: Gd Servicios Integrales C.a",
                "contactos": [
                    {
                        "nombre": "Contacto 1",
                        "telefonos": [
                            "(0414) 791.29.39"
                        ],
                        "whatsapp": [
                            "+584147912939"
                        ],
                        "correos": [
                            "recibotva@gmail.com"
                        ]
                    },
                    {
                        "nombre": "Contacto 2",
                        "telefonos": [
                            "(0412) 357.94.99"
                        ],
                        "whatsapp": [
                            "+584123579499"
                        ],
                        "correos": []
                    },
                    {
                        "nombre": "Contacto 3",
                        "telefonos": [
                            "(0412) 390.09.42"
                        ],
                        "whatsapp": [
                            "+584123900942"
                        ],
                        "correos": [],
                        "notas": "Horario de atención: Lunes a Viernes,  8:00 am - 12:00 pm | 1:00 pm - 4:00 pm"
                    }
                ]
            },
            {
                "categoria": "Seguridad y Mantenimiento",
                "contactos": [
                    {
                        "nombre": "Garita",
                        "telefonos": [
                            "(0412) 337.57.66"
                        ],
                        "whatsapp": [],
                        "correos": [],
                        "notas": "Disponible 24/7 para emergencias."
                    },
                    {
                        "nombre": "Jesús Ramírez: Supervisor General de Seguridad",
                        "telefonos": [
                            "(0412) 877.46.87"
                        ],
                        "whatsapp": [
                            "+584248774687"
                        ],
                        "correos": [],
                        "notas": "Horario de atención: Lunes a Viernes, 9:00 AM - 3:00 PM"
                    },
                    {
                        "nombre": "Luis Núñez: Supervisor General de Mantenimiento",
                        "telefonos": [
                            "(0414) 132.76.90"
                        ],
                        "whatsapp": [
                            "+584141327690"
                        ],
                        "correos": [],
                        "notas": "Horario de atención: Lunes a Viernes, 9:00 AM - 3:00 PM"
                    }
                ]
            },
            {
                "categoria": "Seguridad y Emergencias",
                "contactos": [
                    {
                        "nombre": "Policía Local",
                        "telefonos": [
                            "171",
                            "(0295) 242.29.13"
                        ],
                        "whatsapp": [],
                        "correos": [],
                        "notas": "Emergencias generales."
                    },
                    {
                        "nombre": "Bomberos",
                        "telefonos": [
                            "171 (Ambulancia)",
                            "(0295) 264.14.15"
                        ],
                        "whatsapp": [],
                        "correos": [],
                        "notas": "Emergencias de incendio o rescate."
                    },
                    {
                        "nombre": "Cruz Roja",
                        "telefonos": [
                            "(0416) 899.04.11"
                        ],
                        "whatsapp": [],
                        "correos": [],
                        "notas": "Villa Rosa."
                    },
                    {
                        "nombre": "Protección Civil",
                        "telefonos": [
                            "(0295) 263.80.52",
                            "(0295) 772.18.19"
                        ],
                        "whatsapp": [],
                        "correos": [],
                        "notas": "Atención a emergencias y desastres naturales."
                    }
                ]
            },
            {
                "categoria": "Electricidad",
                "contactos": [
                    {
                        "nombre": "CORPOELEC",
                        "telefonos": [
                            "(0295) 260.16.66",
                            "(0295) 260.16.22",
                            "(0295) 260.16.23",
                            "(0295) 260.16.25",
                            "(0295) 260.15.23"
                        ],
                        "whatsapp": [],
                        "correos": [],
                        "notas": "Emergencias."
                    }
                ]
            },
            {
                "categoria": "Agua",
                "contactos": [
                    {
                        "nombre": "HIDROCARIBE",
                        "telefonos": [
                            "(0295) 263.61.98",
                            "(0295) 263.41.64",
                            "(0295) 263.62.63"
                        ],
                        "whatsapp": [],
                        "correos": [],
                        "notas": "Atención general"
                    }
                ]
            }
        ]
    },
}
