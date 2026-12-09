"use client";

import { useSearchParams } from "next/navigation";
import { serializarFiltros } from "../../../packages/dominio/filtros";

// Paso 11: el nombre y el rol que se buscan viven en la URL (?nombre=…&rol=…), así se pueden compartir y recargar.
// replaceState evita una navegación del servidor en cada tecla; useSearchParams se entera del cambio.
export function useFiltrosUrl() {
  const parametros = useSearchParams();
  const nombre = parametros.get("nombre") ?? "";
  const rol = parametros.get("rol") ?? "";
  const cambiar = (nuevoNombre: string, nuevoRol: string) => {
    // Se conservan los demás parámetros de la URL (por ejemplo, ?pagina= del catálogo).
    const nueva = new URLSearchParams(serializarFiltros(nuevoNombre, nuevoRol));
    parametros.forEach((valor, clave) => {
      if (clave !== "nombre" && clave !== "rol") nueva.set(clave, valor);
    });
    window.history.replaceState(null, "", `?${nueva.toString()}`);
  };
  return { nombre, rol, cambiar };
}
