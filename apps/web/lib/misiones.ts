import type { Mision } from "../../../packages/dominio/tipos";
import { esListaDe, esObjeto, pedir, pedirJSONPrivado, RespuestaInvalidaError } from "./api";
import type { Pagina } from "./catalogo";

// Misión tal como la entrega la API v2: riesgo y descripción pueden faltar en las misiones creadas por coordinación.
export type MisionCampana = Mision & { lugarId: number; riesgo?: string; descripcion?: string };

// Las misiones creadas por coordinación pueden venir sin riesgo ni descripción: estos textos las completan.
export const RIESGO_POR_DEFECTO = "Sin clasificar";
export const DESCRIPCION_POR_DEFECTO = "Misión sin descripción por ahora.";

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

export type Lugar = { id: number; nombre: string };
export type EntradaMision = {
  nombre: string;
  lugarId: number;
  presupuesto: number;
  objetivo: number;
  rolesRequeridos: string[];
};

const esLugar = (valor: unknown): valor is Lugar =>
  esObjeto(valor) && typeof valor.id === "number" && esTexto(valor.nombre);

const esPaginaLugares = (valor: unknown): valor is Pagina<Lugar> =>
  esObjeto(valor) && Array.isArray(valor.results) && esListaDe(esLugar)(valor.results);

// Los lugares donde puede ocurrir una misión (GET /lugares, público).
export async function obtenerLugares(): Promise<Lugar[]> {
  return (await pedir("/lugares", esPaginaLugares, { cache: "no-store" })).results;
}

// Publica una misión (POST /misiones). Solo el rol coordinador puede: con otro rol la API responde 403.
export async function crearMision(token: string, datos: EntradaMision): Promise<MisionCampana> {
  const json = await pedirJSONPrivado("/misiones", token, "POST", datos);
  if (!esMision(json)) throw new RespuestaInvalidaError();
  return json;
}
