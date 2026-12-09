import { notFound } from "next/navigation";
import { CampoToken } from "../../../components/CampoToken";
import { FichaAsignacion } from "../../../components/FichaAsignacion";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function AsignacionPorId({ params }: Props) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Asignación {id}</h1>
      <CampoToken />
      <FichaAsignacion id={id} />
    </main>
  );
}
