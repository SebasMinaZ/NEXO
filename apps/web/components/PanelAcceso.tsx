"use client";

import { useSesion } from "../context/sesion";
import { FormularioAcceso } from "./FormularioAcceso";
import { SesionActiva } from "./SesionActiva";

// Con sesión muestra al usuario conectado; sin sesión, el formulario de ingreso y registro.
export function PanelAcceso() {
  const { sesion } = useSesion();
  return sesion ? <SesionActiva /> : <FormularioAcceso />;
}
