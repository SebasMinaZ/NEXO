import { notFound } from "next/navigation";
import { CampoToken } from "../../../components/CampoToken";
import { FichaEquipo } from "../../../components/FichaEquipo";

type Props = {
  params: Promise<{ id: string }>;
};

// Ficha de un equipo. Un ID que no sea entero positivo no puede existir.
export default async function EquipoPorId({ params }: Props) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Equipo {id}</h1>
      <CampoToken />
      <FichaEquipo id={id} />
    </main>
  );
}
