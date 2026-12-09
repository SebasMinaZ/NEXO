"use client";

import type { ReactNode } from "react";
import { SesionProveedor } from "../context/sesion";
import { EquipoProveedor } from "../context/equipo";
import { TokenTemporalProveedor } from "../context/tokenTemporal";

export function Proveedores({ children }: { children: ReactNode }) {
  return (
    <SesionProveedor>
      <TokenTemporalProveedor>
        <EquipoProveedor>{children}</EquipoProveedor>
      </TokenTemporalProveedor>
    </SesionProveedor>
  );
}
