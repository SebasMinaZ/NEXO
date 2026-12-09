import Link from "next/link";
import { notFound } from "next/navigation";
import { validarCatalogo } from "../../../../packages/dominio/esquemas";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { Pendiente } from "../../components/Pendiente";
import { estadoDe } from "../../lib/api";
import { obtenerHeroes } from "../../lib/catalogo";

type Props = {
  searchParams: Promise<{ pagina?: string }>;
};

// Paso 17: si la API responde 404, esa página del catálogo no existe.
async function cargarPagina(pagina: number) {
  try {
    return await obtenerHeroes(pagina);
  } catch (error: unknown) {
    if (estadoDe(error) === 404) notFound();
    throw error;
  }
}

// Catálogo completo. Componente de servidor: carga los datos y pasa los héroes a un
// componente cliente que filtra.
export default async function Catalogo({ searchParams }: Props) {
  const pedida = Number((await searchParams).pagina);
  const pagina = Number.isInteger(pedida) && pedida > 0 ? pedida : 1;
  const respuesta = await cargarPagina(pagina);
  // Los héroes recibidos se validan con el mismo esquema del laboratorio antes de usarlos.
  const heroes = validarCatalogo({ heroes: respuesta.results });

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      {/* key: al cambiar de página, los filtros empiezan vacíos. */}
      <FiltrosCatalogo key={pagina} heroes={heroes} />
      <nav aria-label="Páginas del catálogo">
        {respuesta.previous && <Link href={`/catalogo?pagina=${pagina - 1}`}>← Anterior</Link>}{" "}
        <span>
          Página {pagina} · {respuesta.count} héroes en total
        </span>{" "}
        {respuesta.next && <Link href={`/catalogo?pagina=${pagina + 1}`}>Siguiente →</Link>}
      </nav>
      <Pendiente pasos={[25]} titulo="Caché">
        Usa la caché del paso 25 para no repetir peticiones.
      </Pendiente>
    </main>
  );
}
