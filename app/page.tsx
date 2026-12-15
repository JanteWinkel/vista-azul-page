import Eventos from "@/components/accesos-directos";
import Footer from "@/components/footer";
//import DiaTrabajador from "@/components/trabajador";
//import AnuncioCenso from "@/components/anuncio_censo_mascotas";
//import InformesAsamblea from "./informes/components/informes";
import InfoUbicacion from "@/components/direccion";
// import PagosSinIdentificar from "@/components/anuncio-reutilizable-2";
import InfoBloqueoControl from "./convovatorias/asamblea";
import InfoRecaudacionPozo from "./convovatorias/InfoRecaudacionPozo";
import InformeGestion2526 from "./informes/components/informe_gestion_2025-2026";
import HeroInicio from "@/components/inicio/hero-inicio";
import AccesosPortal from "@/components/inicio/accesos-portal";
import Reveal from "@/components/reveal";
import AvisosEditables from "@/components/avisos/avisos-editables";
import { avisosVigentes, hoyEnCaracas } from "@/lib/contenido/avisos";
import { leerContenido } from "@/lib/contenido/leer";

export const revalidate = 3600;

export default async function Home() {
  const avisos = avisosVigentes(await leerContenido("avisos"), hoyEnCaracas(new Date()));

  return (
    <main>
      <HeroInicio />

      {/* Avisos vigentes: destino del botón del hero */}
      <div id="avisos" className="scroll-mt-20 pt-10">
        <AvisosEditables avisos={avisos} />
        <Reveal><InfoRecaudacionPozo /></Reveal>
        <Reveal><InformeGestion2526 /></Reveal>
        <Reveal><InfoBloqueoControl /></Reveal>
        {/*<PagosSinIdentificar /> */}
        {/*<DiaTrabajador />*/}
      </div>

      <Reveal><Eventos /></Reveal>
      <Reveal><InfoUbicacion /></Reveal>
      <Reveal><AccesosPortal /></Reveal>
      <Footer />
    </main>
  );
};
