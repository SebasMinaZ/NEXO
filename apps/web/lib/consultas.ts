import { esObjeto, pedirJSON, pedirJSONPrivado, RespuestaInvalidaError } from "./api";

export type HeroeMision = { id: number; nombre: string; rol: string };
export type Mision = { nombre: string; lugar: { nombre: string }; heroes: HeroeMision[] };
export type EntradaAsignar = { equipoId: number; misionId: number };
export type AsignacionCreada = { id: number; equipoId: number; misionId: number };

const esHeroeMision = (valor: unknown): valor is HeroeMision =>
  esObjeto(valor) && typeof valor.id === "number" && typeof valor.nombre === "string" && typeof valor.rol === "string";

const esMision = (valor: unknown): valor is Mision =>
  esObjeto(valor) &&
  typeof valor.nombre === "string" &&
  esObjeto(valor.lugar) &&
  typeof valor.lugar.nombre === "string" &&
  Array.isArray(valor.heroes) &&
  valor.heroes.every(esHeroeMision);

const esAsignacionCreada = (valor: unknown): valor is AsignacionCreada =>
  esObjeto(valor) &&
  typeof valor.id === "number" &&
  typeof valor.equipoId === "number" &&
  typeof valor.misionId === "number";

/**
 * Error devuelto en el campo "errors" de GraphQL (con HTTP 200). Es una clase aparte para que la interfaz
 * muestre el mensaje de la API tal cual, incluso con status 404 (por ejemplo, "Misión inexistente").
 */
export class ErrorGraphQL extends Error {
  status?: number;
  constructor(mensaje: string, status?: number) {
    super(mensaje);
    this.name = "ErrorGraphQL";
    if (status !== undefined) this.status = status;
  }
}

const QUERY_MISION = `query Mision($id: Int!) { mision(id: $id) { nombre lugar { nombre } heroes { id nombre rol } } }`;

const MUTACION_ASIGNAR = `mutation AsignarEquipo($input: AsignarInput!) { asignarEquipo(input: $input) { id equipoId misionId } }`;

// GraphQL responde con HTTP 200 aunque la operación falle: el error viene en el campo "errors" del cuerpo.
// api.ts ya rechaza los HTTP fallidos y los fallos de red; aquí se revisan los errors de un 200.
function extraerDatos(cuerpo: unknown): Record<string, unknown> {
  if (esObjeto(cuerpo) && Array.isArray(cuerpo.errors) && cuerpo.errors.length > 0) {
    const primero: unknown = cuerpo.errors[0];
    const mensaje = esObjeto(primero) && typeof primero.message === "string" ? primero.message : "Error de GraphQL";
    // extensions.status (por ejemplo 401 o 404) se copia como status: la interfaz lo trata como un error HTTP.
    const estado = esObjeto(primero) && esObjeto(primero.extensions) ? primero.extensions.status : undefined;
    throw new ErrorGraphQL(mensaje, typeof estado === "number" ? estado : undefined);
  }
  if (!esObjeto(cuerpo) || !esObjeto(cuerpo.data)) throw new RespuestaInvalidaError();
  return cuerpo.data;
}

const enJSON = (query: string, variables: Record<string, unknown>) => ({ query, variables });

export async function consultarMision(id: number): Promise<Mision> {
  const cuerpo = await pedirJSON("/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(enJSON(QUERY_MISION, { id })),
  });
  const datos = extraerDatos(cuerpo);
  if (!esMision(datos.mision)) throw new RespuestaInvalidaError();
  return datos.mision;
}

export async function asignarEquipo(token: string, input: EntradaAsignar): Promise<AsignacionCreada> {
  const cuerpo = await pedirJSONPrivado("/graphql", token, "POST", enJSON(MUTACION_ASIGNAR, { input }));
  const datos = extraerDatos(cuerpo);
  if (!esAsignacionCreada(datos.asignarEquipo)) throw new RespuestaInvalidaError();
  return datos.asignarEquipo;
}
