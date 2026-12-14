// Guarda o compara las palabras visibles de cada página, tal como las entrega el servidor.
// Sirve para comprobar que un rediseño no cambió ninguna información (montos, teléfonos, fechas...).
//
// Uso (con `npm run dev` corriendo):
//   node scripts/texto-visible.mjs guardar antes     -> .texto-visible/antes.json
//   node scripts/texto-visible.mjs comparar antes    -> compara el sitio actual con esa foto
//
// Compara conjuntos de palabras con su cantidad, no su orden: mover un bloque no cuenta como
// cambio, pero cambiar "$44.30" por "$44.00" sí.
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
        'Portal de propietarios', // botón del hero
        'Portal de propietarios', // título de los accesos al portal
        'Contactos Horarios Calendario Normativas Finanzas Informes', // nombres en los accesos al portal
        'Cómo llegar',
    ],
};

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©' };

const decodificar = (texto) =>
    texto.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (original, e) => {
        if (e[0] === '#') {
            const hex = e[1].toLowerCase() === 'x';
            return String.fromCodePoint(parseInt(e.slice(hex ? 2 : 1), hex ? 16 : 10));
        }
        return ENTIDADES[e.toLowerCase()] ?? original;
    });

export const palabras = (html) => {
    const cuerpo = html
        .replace(/<head\b[\s\S]*?<\/head>/i, ' ')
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
        resultado[ruta] = palabras(await respuesta.text());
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
for (const ruta of RUTAS) {
    const { agregadas, quitadas } = diferencias(foto[ruta], sitio[ruta]);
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
}
console.log(hayProblemas ? '\nHay diferencias de texto.' : 'Sin diferencias de texto no permitidas.');
process.exit(hayProblemas ? 1 : 0);
