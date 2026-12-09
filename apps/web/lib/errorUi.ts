import { estadoDe } from "./api";

export type ErrorUi = { mensaje: string; status?: number; sinConexion: boolean };

/**
 * Convierte un error en lo que la interfaz muestra. 404 usa un texto fijo; los demás usan el
 * mensaje de la API. Con `mensajes` se reemplaza el texto de un status concreto (por ejemplo, el 409).
 */
export function aErrorUi(error: unknown, mensajes: Partial<Record<number, string>> = {}): ErrorUi {
  const status = estadoDe(error);
  // fetch rechaza con TypeError cuando no hay conexión.
  const sinConexion = error instanceof TypeError;
  const original = error instanceof Error ? error.message : String(error);
  const mensaje =
    (status !== undefined ? mensajes[status] : undefined) ??
    (status === 404 ? "El recurso no está disponible" : sinConexion ? "No pudimos conectar con la API." : original);
  return { mensaje, status, sinConexion };
}
