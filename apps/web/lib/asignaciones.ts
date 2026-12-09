import { esListaDe, esObjeto, eliminarPrivado, pedirPrivado } from "./api";

export type EntradaAsignacion = { equipoId: number; misionId: number };
export type Asignacion = { id: number; usuarioId: number; equipoId: number; misionId: number };

const esAsignacion = (valor: unknown): valor is Asignacion =>
  esObjeto(valor) &&
  typeof valor.id === "number" &&
  typeof valor.usuarioId === "number" &&
  typeof valor.equipoId === "number" &&
  typeof valor.misionId === "number";

export function listarAsignaciones(token: string): Promise<Asignacion[]> {
  return pedirPrivado("/asignaciones", token, "GET", esListaDe(esAsignacion));
}

export function obtenerAsignacion(token: string, id: number): Promise<Asignacion> {
  return pedirPrivado(`/asignaciones/${id}`, token, "GET", esAsignacion);
}

export function crearAsignacion(token: string, datos: EntradaAsignacion): Promise<Asignacion> {
  return pedirPrivado("/asignaciones", token, "POST", esAsignacion, datos);
}

export function reemplazarAsignacion(token: string, id: number, datos: EntradaAsignacion): Promise<Asignacion> {
  return pedirPrivado(`/asignaciones/${id}`, token, "PUT", esAsignacion, datos);
}

export function actualizarAsignacion(
  token: string,
  id: number,
  cambios: Partial<EntradaAsignacion>,
): Promise<Asignacion> {
  return pedirPrivado(`/asignaciones/${id}`, token, "PATCH", esAsignacion, cambios);
}

export function eliminarAsignacion(token: string, id: number): Promise<void> {
  return eliminarPrivado(`/asignaciones/${id}`, token);
}
