import { eliminarPrivado, esListaDe, pedirJSONPrivado, pedirPrivado, RespuestaInvalidaError } from "./api";
import { esEquipo, interpretarEquipo, type Equipo } from "./respuestaEquipo";

export type { Equipo };
export type EntradaEquipo = { nombre: string; integrantes: number[] };

// Pide un equipo y comprueba el JSON con interpretarEquipo antes de devolverlo.
// Un rechazo HTTP o un fallo de red ya salen de pedirPrivado; un JSON con otra forma lanza RespuestaInvalidaError.
async function pedirEquipo(ruta: string, token: string, metodo: string, cuerpo?: object): Promise<Equipo> {
  const json = await pedirJSONPrivado(ruta, token, metodo, cuerpo);
  const resultado = interpretarEquipo(json);
  if (!resultado.ok) throw new RespuestaInvalidaError();
  return resultado.equipo;
}

export function listarEquipos(token: string): Promise<Equipo[]> {
  return pedirPrivado("/equipos", token, "GET", esListaDe(esEquipo));
}

export function obtenerEquipo(token: string, id: number): Promise<Equipo> {
  return pedirEquipo(`/equipos/${id}`, token, "GET");
}

export function crearEquipo(token: string, datos: EntradaEquipo): Promise<Equipo> {
  return pedirEquipo("/equipos", token, "POST", datos);
}

export function reemplazarEquipo(token: string, id: number, datos: EntradaEquipo): Promise<Equipo> {
  return pedirEquipo(`/equipos/${id}`, token, "PUT", datos);
}

export function actualizarEquipo(token: string, id: number, cambios: Partial<EntradaEquipo>): Promise<Equipo> {
  return pedirEquipo(`/equipos/${id}`, token, "PATCH", cambios);
}

export function eliminarEquipo(token: string, id: number): Promise<void> {
  return eliminarPrivado(`/equipos/${id}`, token);
}
