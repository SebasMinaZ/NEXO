import type { Mision } from "../../../packages/dominio/tipos";
import { esObjeto, pedir } from "./api";
import type { Pagina } from "./catalogo";

// Misión tal como la entrega la API v2: riesgo y descripción pueden faltar en las misiones creadas por coordinación.
export type MisionCampana = Mision & { lugarId: number; riesgo?: string; descripcion?: string };

const esTexto = (valor: unknown): valor is string => typeof valor === "string";

const esMision = (valor: unknown): valor is MisionCampana =>
  esObjeto(valor) &&
  typeof valor.id === "number" &&
  esTexto(valor.nombre) &&
  typeof valor.lugarId === "number" &&
  typeof valor.presupuesto === "number" &&
  typeof valor.objetivo === "number" &&
  Array.isArray(valor.rolesRequeridos) &&
  valor.rolesRequeridos.every(esTexto) &&
  (valor.riesgo === undefined || esTexto(valor.riesgo)) &&
  (valor.descripcion === undefined || esTexto(valor.descripcion));

const esPaginaMisiones = (valor: unknown): valor is Pagina<MisionCampana> =>
  esObjeto(valor) && typeof valor.count === "number" && Array.isArray(valor.results) && valor.results.every(esMision);

const MAX_PAGINAS = 20;

// Las misiones no son un dato público compartido: se piden en cada visita y no se guardan en caché.
export async function obtenerMisiones(): Promise<{ total: number; misiones: MisionCampana[] }> {
  const misiones: MisionCampana[] = [];
  let total = 0;
  for (let pagina = 1; pagina <= MAX_PAGINAS; pagina += 1) {
    const datos = await pedir(`/misiones?pagina=${pagina}`, esPaginaMisiones, { cache: "no-store" });
    total = datos.count;
    misiones.push(...datos.results);
    if (datos.next === null) break;
  }
  return { total, misiones };
}
