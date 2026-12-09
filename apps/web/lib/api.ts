import { API_NEXO } from "./config";

// Pasos 17 y 18: petición y manejo de errores compartidos por catalogo.ts, equipos.ts y asignaciones.ts.
export const esObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === "object" && valor !== null;

export const esNumeros = (valor: unknown): valor is number[] =>
  Array.isArray(valor) && valor.every(elemento => typeof elemento === "number");

export const esTextos = (valor: unknown): valor is string[] =>
  Array.isArray(valor) && valor.every(elemento => typeof elemento === "string");

/** Convierte la comprobación de un elemento en la de una lista de elementos. */
export const esListaDe =
  <T>(esElemento: (valor: unknown) => valor is T) =>
  (valor: unknown): valor is T[] =>
    Array.isArray(valor) && valor.every(esElemento);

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

export async function pedir<T>(
  ruta: string,
  esperado: (valor: unknown) => valor is T,
  opciones?: RequestInit,
): Promise<T> {
  // Si falla la red, fetch rechaza con un Error sin status y se propaga tal cual.
  const response = await fetch(direccion(ruta), opciones);
  await revisar(response);
  const cuerpo = await leerJSON(response);
  if (!esperado(cuerpo)) throw new Error("Respuesta inválida");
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
