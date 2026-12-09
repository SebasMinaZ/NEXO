import Link from "next/link";
import { notFound } from "next/navigation";
import { DetalleMision } from "../../../components/DetalleMision";
import { PanelEquipo } from "../../../components/PanelEquipo";
import { Pendiente } from "../../../components/Pendiente";

type Props = {
  params: Promise<{ id: string }>;
};

// Formación de un equipo para una misión. La clase tema-formacion cambia el acento a
// dorado en todo lo que está dentro (paso 31), sin estilos nuevos en los componentes.
export default async function Formacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  // Un ID que no sea entero positivo no puede ser una misión.
  if (!Number.isInteger(misionId) || misionId <= 0) notFound();
  return (
    <main className="pagina tema-formacion">
      <Link href="/">← Volver a la campaña</Link>
      <p className="kicker">Cuartel de operaciones</p>
      <h1>Formación · misión {id}</h1>
      <DetalleMision misionId={misionId} />
      <Pendiente pasos={[12]} titulo="Briefing de la misión">
        Muestra presupuesto, objetivo y roles en un diálogo accesible: foco atrapado, Escape para cerrar y foco de
        vuelta al botón que lo abrió. El nombre, el lugar y los héroes ya salen de consultarMision en la sección de
        arriba.
      </Pendiente>
      <div className="dos-columnas">
        <section aria-label="Héroes disponibles">
          <Pendiente pasos={[4, 11]} titulo="Búsqueda y filtros">
            Cuando cargues los héroes aquí, reutiliza FiltrosCatalogo pasándolos por props.
          </Pendiente>
          <Pendiente pasos={[17, 25]} titulo="Héroes para reclutar">
            Reutiliza la lista del catálogo con TarjetaHeroe. El botón Reclutar despacha
            {' { tipo: "añadir", id } '} y marca la tarjeta como seleccionada.
          </Pendiente>
        </section>
        <PanelEquipo misionId={misionId} />
      </div>
    </main>
  );
}
