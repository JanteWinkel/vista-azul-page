// Guarda o compara las palabras visibles de cada página, tal como las entrega el servidor.
// Sirve para comprobar que un rediseño no cambió ninguna información (montos, teléfonos, fechas...).
//
// Uso (con `npm run dev` corriendo):
//   node scripts/texto-visible.mjs guardar antes     -> .texto-visible/antes.json
//   node scripts/texto-visible.mjs comparar antes    -> compara el sitio actual con esa foto
//
// Compara tres cosas por ruta:
// 1. Las palabras visibles, con su cantidad: cambiar "$44.30" por "$44.00" falla.
// 2. Los valores de href y alt: un número de WhatsApp o un PDF cambiado solo en el enlace falla.
// 3. El orden de los datos con números (montos, teléfonos, cuentas, fechas): si cambia, avisa
//    para revisarlo a mano, sin fallar, porque mover un bloque aprobado también cambia el orden.
//    Un aviso puede ser dos teléfonos intercambiados entre contactos: revísalo siempre.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000';
const RUTAS = ['/', '/contactos', '/horarios', '/calendario', '/normativas', '/finanzas', '/informes'];
const DIR = '.texto-visible';

// Texto nuevo aprobado en el documento de diseño. Solo puede aparecer; nunca justifica que algo desaparezca.
const PERMITIDO = {
    '/': [
        'Isla de Margarita · Villa Juana',
        'Terrazas de Vista Azul',
        'El portal de los propietarios: avisos, finanzas, normas y contactos del conjunto, en un solo lugar.',
        'Avisos vigentes',
        'Finanzas', // botón del hero
        'Portal de propietarios', // título de los accesos al portal
        'Contactos Horarios Calendario Normativas Finanzas Informes', // nombres en los accesos al portal
        'Cómo llegar',
    ],
    // La leyenda del calendario usa el título completo de cada evento fijo editable.
    '/calendario': ['a los TH', 'en oficina'],
};

// Enlaces o textos alternativos nuevos aprobados (solo pueden aparecer), por ruta y en todas las rutas.
const PERMITIDO_ATRIBUTOS = {
    '/finanzas': ['href=https://cuotaclara.app'], // estado de cuenta, ahora en Cuota Clara
};
// Enlaces aprobados para quitar, por ruta.
const PERMITIDO_QUITAR_ATRIBUTOS = {
    '/finanzas': ['href=https://www.condominiosifac.com'], // reemplazado por cuotaclara.app
};
// La barra lleva el logo original y su versión clara; solo una se ve a la vez.
const PERMITIDO_ATRIBUTOS_TODAS = ['alt=Terrazas de Vista Azul'];

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©' };

const decodificar = (texto) =>
    texto.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (original, e) => {
        if (e[0] === '#') {
            const hex = e[1].toLowerCase() === 'x';
            return String.fromCodePoint(parseInt(e.slice(hex ? 2 : 1), hex ? 16 : 10));
        }
        return ENTIDADES[e.toLowerCase()] ?? original;
    });

const sinCabecera = (html) => html.replace(/<head\b[\s\S]*?<\/head>/i, ' ');

// Valores de href y alt (sin anclas internas de Next ni textos alternativos vacíos).
export const atributos = (html) =>
    [...sinCabecera(html).matchAll(/\s(href|alt)="([^"]*)"/g)]
        .map(([, nombre, valor]) => `${nombre}=${decodificar(valor)}`)
        .filter((a) => a !== 'alt=' && !a.startsWith('href=/_next/'));

const tieneNumero = (p) => /\d/.test(p);

export const palabras = (html) => {
    const cuerpo = sinCabecera(html)
        .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ')
        .replace(/<!--[\s\S]*?-->/g, ' ')
        .replace(/<[^>]+>/g, ' ');
    return decodificar(cuerpo).split(/\s+/).filter(Boolean);
};

const contar = (lista) => {
    const mapa = new Map();
    for (const p of lista) mapa.set(p, (mapa.get(p) ?? 0) + 1);
    return mapa;
};

const leerSitio = async () => {
    const resultado = {};
    for (const ruta of RUTAS) {
        const respuesta = await fetch(BASE + ruta);
        if (!respuesta.ok) throw new Error(`${ruta} respondió ${respuesta.status}`);
        const html = await respuesta.text();
        resultado[ruta] = { palabras: palabras(html), atributos: atributos(html) };
    }
    return resultado;
};

const diferencias = (antes, despues) => {
    const a = contar(antes);
    const d = contar(despues);
    const agregadas = [];
    const quitadas = [];
    for (const [p, n] of d) for (let i = (a.get(p) ?? 0); i < n; i++) agregadas.push(p);
    for (const [p, n] of a) for (let i = (d.get(p) ?? 0); i < n; i++) quitadas.push(p);
    return { agregadas, quitadas };
};

const [accion, nombre] = process.argv.slice(2);
if (!['guardar', 'comparar'].includes(accion) || !nombre) {
    console.error('Uso: node scripts/texto-visible.mjs <guardar|comparar> <nombre>');
    process.exit(2);
}

const sitio = await leerSitio();

if (accion === 'guardar') {
    await mkdir(DIR, { recursive: true });
    await writeFile(`${DIR}/${nombre}.json`, JSON.stringify(sitio, null, 2));
    console.log(`Guardado ${DIR}/${nombre}.json (${RUTAS.length} rutas).`);
    process.exit(0);
}

const foto = JSON.parse(await readFile(`${DIR}/${nombre}.json`, 'utf8'));
let hayProblemas = false;
let hayAvisos = false;
for (const ruta of RUTAS) {
    // Las fotos antiguas guardaban solo la lista de palabras.
    const antes = Array.isArray(foto[ruta]) ? { palabras: foto[ruta] } : foto[ruta];
    const ahora = sitio[ruta];
    const { agregadas, quitadas } = diferencias(antes.palabras, ahora.palabras);
    const permitidas = contar((PERMITIDO[ruta] ?? []).flatMap((frase) => frase.split(/\s+/)));
    const noPermitidas = agregadas.filter((p) => {
        const n = permitidas.get(p) ?? 0;
        if (n === 0) return true;
        permitidas.set(p, n - 1);
        return false;
    });
    if (noPermitidas.length || quitadas.length) {
        hayProblemas = true;
        console.log(`\n${ruta}`);
        if (quitadas.length) console.log(`  quitadas:  ${quitadas.join(' | ')}`);
        if (noPermitidas.length) console.log(`  agregadas: ${noPermitidas.join(' | ')}`);
    }

    if (antes.atributos) {
        const enlaces = diferencias(antes.atributos, ahora.atributos);
        const permitidos = contar([...(PERMITIDO_ATRIBUTOS[ruta] ?? []), ...PERMITIDO_ATRIBUTOS_TODAS]);
        const enlacesNuevos = enlaces.agregadas.filter((a) => {
            const n = permitidos.get(a) ?? 0;
            if (n === 0) return true;
            permitidos.set(a, n - 1);
            return false;
        });
        const permitidosQuitar = contar(PERMITIDO_QUITAR_ATRIBUTOS[ruta] ?? []);
        enlaces.quitadas = enlaces.quitadas.filter((a) => {
            const n = permitidosQuitar.get(a) ?? 0;
            if (n === 0) return true;
            permitidosQuitar.set(a, n - 1);
            return false;
        });
        if (enlacesNuevos.length || enlaces.quitadas.length) {
            hayProblemas = true;
            console.log(`\n${ruta} (enlaces y textos alternativos)`);
            if (enlaces.quitadas.length) console.log(`  quitados:  ${enlaces.quitadas.join(' | ')}`);
            if (enlacesNuevos.length) console.log(`  agregados: ${enlacesNuevos.join(' | ')}`);
        }
    }

    const datosAntes = antes.palabras.filter(tieneNumero);
    const datosAhora = ahora.palabras.filter(tieneNumero);
    const i = datosAntes.findIndex((p, n) => p !== datosAhora[n]);
    if (i !== -1 || datosAntes.length !== datosAhora.length) {
        hayAvisos = true;
        const desde = Math.max(0, (i === -1 ? datosAntes.length : i) - 2);
        console.log(`\n${ruta}: AVISO, cambió el orden de los datos con números. Revisar a mano que cada dato siga junto a su dueño.`);
        console.log(`  antes: ${datosAntes.slice(desde, desde + 6).join(' | ')}`);
        console.log(`  ahora: ${datosAhora.slice(desde, desde + 6).join(' | ')}`);
    }
}
if (hayAvisos) console.log('\nHay avisos de orden: revisarlos antes de dar el cambio por bueno.');
console.log(hayProblemas ? '\nHay diferencias de texto.' : 'Sin diferencias de texto no permitidas.');
process.exit(hayProblemas ? 1 : 0);
