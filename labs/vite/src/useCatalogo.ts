import { useEffect, useState } from "react";
import { cargarJSON } from "../../../packages/dominio/cargar";
import { validarCatalogo, validarPrimeraMision } from "../../../packages/dominio/esquemas";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";

// Paso 9: hook propio con la carga del catálogo.
export function useCatalogo(url: string) {
  const [catalogo, setCatalogo] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [mision, setMision] = useState<Mision | undefined>(undefined);
  const [intento, setIntento] = useState(0);

  const mostrarError = (e: unknown) => setCatalogo({ estado: "error", mensaje: e instanceof Error ? e.message : String(e) });
  const reintentar = () => setIntento(n => n + 1);

  useEffect(() => {
    const controller = new AbortController();
    setCatalogo({ estado: "cargando" });
    cargarJSON<unknown>(url, controller.signal)
      .then(datos => {
        setCatalogo({ estado: "listo", datos: validarCatalogo(datos) });
        setMision(validarPrimeraMision(datos));
      })
      .catch((e: unknown) => { if (!controller.signal.aborted) mostrarError(e); });
    // Limpieza: se ejecuta al desmontar o antes de volver a pedir.
    return () => controller.abort();
  }, [url, intento]);

  return { catalogo, mision, reintentar, mostrarError };
}
