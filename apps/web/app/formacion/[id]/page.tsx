import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Formacion } from "../../../components/Formacion";
import { obtenerTodosLosHeroes } from "../../../lib/catalogo";
import { obtenerMisiones } from "../../../lib/misiones";

type Props = {
  params: Promise<{ id: string }>;
};

// Formación de un equipo para una misión. La clase tema-formacion cambia el acento a
// dorado en todo lo que está dentro (paso 31), sin estilos nuevos en los componentes.
export default async function PaginaFormacion({ params }: Props) {
  const { id } = await params;
  const misionId = Number(id);
  // Un ID que no sea entero positivo no puede ser una misión.
  if (!Number.isInteger(misionId) || misionId <= 0) notFound();
  // Los héroes son datos públicos (con caché); las misiones se piden siempre frescas.
  const [heroes, { misiones }] = await Promise.all([obtenerTodosLosHeroes(), obtenerMisiones()]);
  const mision = misiones.find(candidata => candidata.id === misionId);
  if (!mision) notFound();
  return (
    <main className="tema-formacion">
      {/* useSearchParams (filtros en la URL) pide un límite Suspense. */}
      <Suspense fallback={<p role="status">Cargando la formación…</p>}>
        <Formacion mision={mision} heroes={heroes} />
      </Suspense>
    </main>
  );
}
