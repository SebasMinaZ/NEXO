import { esObjeto, pedir } from "./api";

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

const esEquipo = (valor: unknown): valor is Equipo => esObjeto(valor) && typeof valor.id === "number";

export async function crearEquipo(token: string, datos: EntradaEquipo): Promise<Equipo> {
  return pedir("/equipos", esEquipo, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(datos),
  });
}
