import { API_NEXO } from "./config";

// Paso 17: petición y manejo de errores compartidos por catalogo.ts y equipos.ts.
export const esObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === "object" && valor !== null;

/** Devuelve el status HTTP de un error de la API, o undefined si no vino de una respuesta. */
export function estadoDe(error: unknown): number | undefined {
  return error instanceof Error && "status" in error && typeof error.status === "number" ? error.status : undefined;
}

export async function pedir<T>(
  ruta: string,
  esperado: (valor: unknown) => valor is T,
  opciones?: RequestInit,
): Promise<T> {
  // Si falla la red, fetch rechaza con un Error sin status y se propaga tal cual.
  const response = await fetch(`${API_NEXO.replace(/\/$/, "")}${ruta}`, opciones);
  let cuerpo: unknown;
  try {
    cuerpo = await response.json();
  } catch {
    cuerpo = undefined;
  }
  // fetch no rechaza un 404 ni un 500: hay que revisar response.ok.
  if (!response.ok) {
    // La API responde los errores como { error: { codigo, mensaje } }.
    const detalle = esObjeto(cuerpo) && esObjeto(cuerpo.error) ? cuerpo.error.mensaje : undefined;
    const mensaje = typeof detalle === "string" ? detalle : `Error ${response.status}`;
    throw Object.assign(new Error(mensaje), { status: response.status });
  }
  if (!esperado(cuerpo)) throw new Error("Respuesta inválida");
  return cuerpo;
}
