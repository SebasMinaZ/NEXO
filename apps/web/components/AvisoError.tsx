import Link from "next/link";
import type { ErrorUi } from "../lib/errorUi";

type Props = {
  error: ErrorUi;
  onReintentar?: () => void;
  /** Ofrece "Reintentar" con cualquier error salvo el 401 (con un 401 hay que ingresar de nuevo). */
  siempreReintentar?: boolean;
};

// Error de una operación: el mensaje, el enlace a /ingresar si la sesión no vale y el botón para reintentar
// (por defecto, solo sin conexión).
export function AvisoError({ error, onReintentar, siempreReintentar = false }: Props) {
  const reintentar = onReintentar && (error.sinConexion || (siempreReintentar && error.status !== 401));
  return (
    <div role="alert">
      <p>{error.mensaje}</p>
      {error.status === 401 && <Link href="/ingresar">Ingresar</Link>}
      {reintentar && (
        <button type="button" onClick={onReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}
