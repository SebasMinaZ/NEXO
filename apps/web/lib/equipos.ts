import { esListaDe, esNumeros, esObjeto, esTextos, eliminarPrivado, pedirPrivado } from "./api";

export type EntradaEquipo = { nombre: string; integrantes: number[] };
export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

// Las respuestas se validan campo por campo antes de usarlas.
const esEquipo = (valor: unknown): valor is Equipo =>
  esObjeto(valor) &&
  typeof valor.id === "number" &&
  typeof valor.usuarioId === "number" &&
  typeof valor.nombre === "string" &&
  esNumeros(valor.integrantes) &&
  typeof valor.coste === "number" &&
  typeof valor.potencia === "number" &&
  esTextos(valor.roles);

export function listarEquipos(token: string): Promise<Equipo[]> {
  return pedirPrivado("/equipos", token, "GET", esListaDe(esEquipo));
}

export function obtenerEquipo(token: string, id: number): Promise<Equipo> {
  return pedirPrivado(`/equipos/${id}`, token, "GET", esEquipo);
}

export function crearEquipo(token: string, datos: EntradaEquipo): Promise<Equipo> {
  return pedirPrivado("/equipos", token, "POST", esEquipo, datos);
}

export function reemplazarEquipo(token: string, id: number, datos: EntradaEquipo): Promise<Equipo> {
  return pedirPrivado(`/equipos/${id}`, token, "PUT", esEquipo, datos);
}

export function actualizarEquipo(token: string, id: number, cambios: Partial<EntradaEquipo>): Promise<Equipo> {
  return pedirPrivado(`/equipos/${id}`, token, "PATCH", esEquipo, cambios);
}

export function eliminarEquipo(token: string, id: number): Promise<void> {
  return eliminarPrivado(`/equipos/${id}`, token);
}
