import { API_NEXO } from "./config";

// Pasos 17 y 18: petición y manejo de errores compartidos por catalogo.ts, equipos.ts y asignaciones.ts.
export const esObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === "object" && valor !== null;

/** Convierte la comprobación de un elemento en la de una lista de elementos. */
export const esListaDe =
  <T>(esElemento: (valor: unknown) => valor is T) =>
  (valor: unknown): valor is T[] =>
    Array.isArray(valor) && valor.every(esElemento);

/**
 * La API respondió con éxito, pero el JSON no tiene la forma esperada (paso 21). No es un error HTTP
 * (no tiene status) ni de red: por eso tiene su propia clase y la interfaz puede distinguirlo.
 */
export class RespuestaInvalidaError extends Error {
  constructor() {
    super("Respuesta inválida");
    this.name = "RespuestaInvalidaError";
  }
}

/** Devuelve el status HTTP de un error de la API, o undefined si no vino de una respuesta. */
export function estadoDe(error: unknown): number | undefined {
  return error instanceof Error && "status" in error && typeof error.status === "number" ? error.status : undefined;
}

async function leerJSON(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return undefined;
  }
}

// fetch no rechaza un 404 ni un 500: hay que revisar response.ok.
async function revisar(response: Response): Promise<void> {
  if (response.ok) return;
  // La API responde los errores como { error: { codigo, mensaje } }.
  const cuerpo = await leerJSON(response);
  const detalle = esObjeto(cuerpo) && esObjeto(cuerpo.error) ? cuerpo.error.mensaje : undefined;
  const mensaje = typeof detalle === "string" ? detalle : `Error ${response.status}`;
  throw Object.assign(new Error(mensaje), { status: response.status });
}

const direccion = (ruta: string) => `${API_NEXO.replace(/\/$/, "")}${ruta}`;

// Pide y devuelve el JSON tal como llegó, sin validarlo: quien lo llama debe comprobarlo.
export async function pedirJSON(ruta: string, opciones?: RequestInit): Promise<unknown> {
  // Si falla la red, fetch rechaza con un Error sin status y se propaga tal cual.
  const response = await fetch(direccion(ruta), opciones);
  await revisar(response);
  return leerJSON(response);
}

export async function pedir<T>(
  ruta: string,
  esperado: (valor: unknown) => valor is T,
  opciones?: RequestInit,
): Promise<T> {
  const cuerpo = await pedirJSON(ruta, opciones);
  if (!esperado(cuerpo)) throw new RespuestaInvalidaError();
  return cuerpo;
}

// Paso 18: peticiones privadas. Llevan el token; POST, PUT y PATCH envían JSON.
function opcionesPrivadas(token: string, metodo: string, cuerpo?: object): RequestInit {
  return {
    method: metodo,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(cuerpo === undefined ? {} : { "Content-Type": "application/json" }),
    },
    body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
  };
}

// Igual que pedirJSON, pero con el token de la sesión.
export function pedirJSONPrivado(ruta: string, token: string, metodo: string, cuerpo?: object): Promise<unknown> {
  return pedirJSON(ruta, opcionesPrivadas(token, metodo, cuerpo));
}

export function pedirPrivado<T>(
  ruta: string,
  token: string,
  metodo: string,
  esperado: (valor: unknown) => valor is T,
  cuerpo?: object,
): Promise<T> {
  return pedir(ruta, esperado, opcionesPrivadas(token, metodo, cuerpo));
}

// Petición privada sin cuerpo en la respuesta (204): revisa response.ok y no llama a response.json().
export async function solicitarPrivado(ruta: string, token: string, metodo: string): Promise<void> {
  const response = await fetch(direccion(ruta), opcionesPrivadas(token, metodo));
  await revisar(response);
}

export function eliminarPrivado(ruta: string, token: string): Promise<void> {
  return solicitarPrivado(ruta, token, "DELETE");
}
