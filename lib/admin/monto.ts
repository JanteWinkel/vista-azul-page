const contar = (texto: string, caracter: string) => texto.split(caracter).length - 1

/** La parte entera con separador de miles debe venir en grupos de 3: 1.234.567 o 42,406. */
const milesValidos = (entero: string, separador: string) =>
    new RegExp(`^\\d{1,3}(\\${separador}\\d{3})+$`).test(entero)

/**
 * Lee un monto escrito en el teléfono, con coma o punto decimal y con o sin separador de miles.
 * Si hay coma y punto, el último que aparece es el decimal. Si solo hay comas, una es decimal y varias
 * son un error. Si solo hay puntos, uno es decimal y varios son de miles. Un solo separador seguido de
 * exactamente 3 cifras es ambiguo y se rechaza. Devuelve null si no se entiende.
 */
export function leerMonto(texto: string): number | null {
    const limpio = texto.replace(/\s+/g, '').replace(/^\$/, '')
    if (!/^\d[\d.,]*$/.test(limpio) || /[.,]$/.test(limpio)) return null

    const comas = contar(limpio, ',')
    const puntos = contar(limpio, '.')
    // "50.000" o "58,000": un solo separador seguido de 3 cifras puede ser de miles o decimal. Se
    // rechaza para no guardar nunca un monto dividido o multiplicado por mil.
    if (comas + puntos === 1 && /^\d+[.,]\d{3}$/.test(limpio)) return null
    let normalizado: string

    if (comas > 0 && puntos > 0) {
        const decimal = limpio.lastIndexOf(',') > limpio.lastIndexOf('.') ? ',' : '.'
        const miles = decimal === ',' ? '.' : ','
        if (contar(limpio, decimal) !== 1) return null
        const [entero, fraccion] = limpio.split(decimal)
        if (!milesValidos(entero, miles)) return null
        normalizado = `${entero.split(miles).join('')}.${fraccion}`
    } else if (comas > 0) {
        if (comas > 1) return null
        normalizado = limpio.replace(',', '.')
    } else if (puntos > 1) {
        if (!milesValidos(limpio, '.')) return null
        normalizado = limpio.split('.').join('')
    } else {
        normalizado = limpio
    }

    const valor = Number(normalizado)
    return Number.isFinite(valor) ? valor : null
}
