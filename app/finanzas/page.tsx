import { leerContenido } from "@/lib/contenido/leer";
import FinanzasCliente from "./finanzas-cliente";

export const revalidate = 3600;

export default async function PaginaFinanzas() {
    const deuda = await leerContenido("deuda");
    return <FinanzasCliente deuda={deuda} />;
}
