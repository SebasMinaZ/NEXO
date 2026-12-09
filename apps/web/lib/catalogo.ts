import type { Heroe } from "../../../packages/dominio/tipos";
import { esObjeto, pedir } from "./api";

export type Pagina<T> = { count: number; next: string | null; previous: string | null; results: T[] };

const esPagina = (valor: unknown): valor is Pagina<Heroe> => esObjeto(valor) && Array.isArray(valor.results);
const esHeroe = (valor: unknown): valor is Heroe => esObjeto(valor) && typeof valor.id === "number";

export async function obtenerHeroes(pagina: number): Promise<Pagina<Heroe>> {
  return pedir(`/heroes?pagina=${pagina}`, esPagina);
}

export async function obtenerHeroe(id: number): Promise<Heroe> {
  return pedir(`/heroes/${id}`, esHeroe);
}
