import type { Heroe } from "../../../packages/dominio/tipos";
import { esObjeto, pedir } from "./api";
import { crearCacheCatalogo } from "./cacheCatalogo";

export type Pagina<T> = { count: number; next: string | null; previous: string | null; results: T[] };

const esPagina = (valor: unknown): valor is Pagina<Heroe> => esObjeto(valor) && Array.isArray(valor.results);
const esHeroe = (valor: unknown): valor is Heroe => esObjeto(valor) && typeof valor.id === "number";

// Paso 25: caché del catálogo PÚBLICO, una por página. Vive en el servidor y la comparten todos los visitantes.
// Por eso solo se usa aquí: /heroes no envía token ni cookies. NUNCA la uses con equipos, asignaciones, misiones
// ni datos de sesión: lo que una persona cargara se le mostraría a otra.
type CachePagina = { obtener: () => Promise<Pagina<Heroe>>; invalidar: () => void };
const cachesPorPagina = new Map<number, CachePagina>();

// Única función que llama a la API del catálogo: el registro cuenta las peticiones reales (solo en desarrollo).
function pedirPagina(pagina: number): Promise<Pagina<Heroe>> {
  if (process.env.NODE_ENV === "development") console.log(`[catálogo] petición a la API: /heroes?pagina=${pagina}`);
  return pedir(`/heroes?pagina=${pagina}`, esPagina);
}

export function obtenerHeroes(pagina: number): Promise<Pagina<Heroe>> {
  let cache = cachesPorPagina.get(pagina);
  if (!cache) {
    cache = crearCacheCatalogo(() => pedirPagina(pagina));
    cachesPorPagina.set(pagina, cache);
  }
  const promesa = cache.obtener();
  // Una página que falla (por ejemplo, ?pagina=999 da 404) no se queda en el Map: así no crece con números inventados.
  const actual = cache;
  promesa.catch(() => {
    if (cachesPorPagina.get(pagina) === actual) cachesPorPagina.delete(pagina);
  });
  return promesa;
}

// Descarta todas las páginas guardadas: la siguiente lectura de cada una vuelve a pedir la API.
export function invalidarCatalogo(): void {
  cachesPorPagina.forEach(cache => cache.invalidar());
  cachesPorPagina.clear();
}

// Todos los héroes: pide la página 1 y, con su tamaño, las que falten. Sigue siendo el catálogo público en caché.
export async function obtenerTodosLosHeroes(): Promise<Heroe[]> {
  const primera = await obtenerHeroes(1);
  const tamano = primera.results.length;
  if (tamano === 0 || primera.next === null) return primera.results;
  const paginas = Math.ceil(primera.count / tamano);
  const resto = await Promise.all(Array.from({ length: paginas - 1 }, (_, indice) => obtenerHeroes(indice + 2)));
  return [primera, ...resto].flatMap(pagina => pagina.results);
}

export async function obtenerHeroe(id: number): Promise<Heroe> {
  return pedir(`/heroes/${id}`, esHeroe);
}
