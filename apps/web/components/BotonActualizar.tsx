"use client";

import { useTransition } from "react";
import { actualizarCatalogo } from "../app/catalogo/acciones";

// Botón «Actualizar»: pide al servidor invalidar la caché del catálogo y volver a cargarlo.
export function BotonActualizar() {
  const [pendiente, iniciar] = useTransition();
  return (
    <>
      <button type="button" disabled={pendiente} onClick={() => iniciar(() => actualizarCatalogo())}>
        Actualizar
      </button>
      {pendiente && <span role="status"> Actualizando…</span>}
    </>
  );
}
