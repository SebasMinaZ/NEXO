import type { Heroe } from "./tipos";

// Función que calcula la media de las tres estadísticas de un héroe, sin redondear.
export type FuncionMedia = (fuerza: number, inteligencia: number, velocidad: number) => number;

// Versión JavaScript: la misma fórmula que wasm/potencia.wat. Sirve de respaldo si WASM falla.
export const mediaJS: FuncionMedia = (fuerza, inteligencia, velocidad) => (fuerza + inteligencia + velocidad) / 3;

// Carga el binario con instantiateStreaming y devuelve su función media.
// Si la red, el binario o la exportación fallan, rechaza: quien llama decide usar mediaJS.
export async function cargarMediaWasm(url: string): Promise<FuncionMedia> {
  const { instance } = await WebAssembly.instantiateStreaming(fetch(url), {});
  const media = instance.exports.media;
  if (typeof media !== "function") throw new Error("El módulo WASM no exporta la función media");
  return (fuerza, inteligencia, velocidad) => Number(media(fuerza, inteligencia, velocidad));
}

// Potencia del equipo: se suman las medias de cada héroe y se redondea una sola vez, al final.
export function potenciaEquipo(equipo: Heroe[], media: FuncionMedia): number {
  return Math.round(
    equipo.reduce((total, heroe) => total + media(heroe.fuerza, heroe.inteligencia, heroe.velocidad), 0),
  );
}
