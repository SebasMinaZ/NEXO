import { estadoDe, RespuestaInvalidaError } from "./api";
import { ErrorGraphQL } from "./consultas";

export type ErrorUi = { mensaje: string; status?: number; sinConexion: boolean; formato: boolean };

/**
 * Convierte un error en lo que la interfaz muestra y distingue tres fallos: un rechazo HTTP (tiene status),
 * un fallo de red (`sinConexion`) y una respuesta con formato inesperado (`formato`). 404 usa un texto fijo;
 * los demás usan el mensaje de la API. Con `mensajes` se reemplaza el texto de un status concreto (por ejemplo, el 409).
 */
export function aErrorUi(error: unknown, mensajes: Partial<Record<number, string>> = {}): ErrorUi {
  const status = estadoDe(error);
  // fetch rechaza con TypeError cuando no hay conexión.
  const sinConexion = error instanceof TypeError;
  // La API respondió bien, pero el JSON no pasó la validación (interpretarEquipo, paso 21).
  const formato = error instanceof RespuestaInvalidaError;
  // Un error de GraphQL trae su propio mensaje (p. ej. "Misión inexistente"): se muestra tal cual.
  const deGraphQL = error instanceof ErrorGraphQL;
  const original = error instanceof Error ? error.message : String(error);
  const mensaje =
    (status !== undefined ? mensajes[status] : undefined) ??
    (deGraphQL
      ? original
      : status === 404
        ? "El recurso no está disponible"
        : sinConexion
          ? "No pudimos conectar con la API."
          : formato
            ? "La API respondió con un formato inesperado."
            : original);
  return { mensaje, status, sinConexion, formato };
}
