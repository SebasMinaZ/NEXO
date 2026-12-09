import Link from "next/link";
import { notFound } from "next/navigation";
import { validarCatalogo } from "../../../../../packages/dominio/esquemas";
import { rutaHeroe } from "../../../components/EnlaceHeroe";
import { estadoDe } from "../../../lib/api";
import { obtenerHeroe } from "../../../lib/catalogo";

type Props = {
  params: Promise<{ id: string }>;
};

const ESTADISTICAS = ["fuerza", "inteligencia", "velocidad"] as const;

// Reutiliza la validación de rutaHeroe: solo valen los enteros positivos.
function esIdValido(id: number): boolean {
  try {
    rutaHeroe(id);
    return true;
  } catch {
    return false;
  }
}

// Paso 17: un 404 muestra not-found; cualquier otro fallo lo recoge error.tsx.
async function cargarHeroe(id: number) {
  try {
    return await obtenerHeroe(id);
  } catch (error: unknown) {
    if (estadoDe(error) === 404) notFound();
    throw error;
  }
}

// Expediente de un héroe. La ruta debe funcionar al abrirla o recargarla directamente.
export default async function ExpedienteHeroe({ params }: Props) {
  const { id } = await params;
  if (!esIdValido(Number(id))) notFound();
  const [heroe] = validarCatalogo({ heroes: [await cargarHeroe(Number(id))] });
  return (
    <main className="pagina">
      <Link href="/catalogo">← Volver al catálogo</Link>
      <h1>{heroe.nombre}</h1>
      <p>
        {heroe.rol} · {heroe.coste} créditos
      </p>
      <ul>
        {ESTADISTICAS.map(estadistica => (
          <li key={estadistica}>
            {estadistica}: {heroe[estadistica]}
          </li>
        ))}
      </ul>
    </main>
  );
}
