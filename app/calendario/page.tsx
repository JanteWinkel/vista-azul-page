import EventSchedule from "./calendario_components/eventos";
import Footer from "@/components/footer";
import Calendario from "./calendario_components/calendario";
import ReligiousHolidays from "./calendario_components/eventos_religiosos";
import { leerContenido } from "@/lib/contenido/leer";

export const revalidate = 3600;

const EventCalendar = async () => {
  const eventos = await leerContenido("eventos");

  return (
    <div>
      <EventSchedule eventos={eventos} />
      <ReligiousHolidays religiosas={eventos.religiosas} />
      <div>
        <Calendario eventos={eventos} />

      </div>
      <Footer />
    </div>
  );
};

export default EventCalendar;
