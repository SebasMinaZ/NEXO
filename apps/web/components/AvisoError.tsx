import Link from "next/link";
import type { ErrorUi } from "../lib/errorUi";

// Error de una operación: el mensaje, el enlace a /ingresar si la sesión no vale y,
// sin conexión, el botón para reintentar.
export function AvisoError({ error, onReintentar }: { error: ErrorUi; onReintentar?: () => void }) {
  return (
    <div role="alert">
      <p>{error.mensaje}</p>
      {error.status === 401 && <Link href="/ingresar">Ingresar</Link>}
      {error.sinConexion && onReintentar && (
        <button type="button" onClick={onReintentar}>
          Reintentar
        </button>
      )}
    </div>
  );
}
