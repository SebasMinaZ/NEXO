"use client";

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";

// TEMPORAL hasta el paso 19: el token se pega a mano y vive solo en memoria (recargar lo borra).
// En el paso 19 se elimina este contexto y el token sale de la sesión real (context/sesion.tsx).
type ValorToken = { token: string; cambiarToken: Dispatch<SetStateAction<string>> };

const TokenTemporalContext = createContext<ValorToken | null>(null);

export function TokenTemporalProveedor({ children }: { children: ReactNode }) {
  const [token, cambiarToken] = useState("");
  return <TokenTemporalContext.Provider value={{ token, cambiarToken }}>{children}</TokenTemporalContext.Provider>;
}

export function useTokenTemporal() {
  const valor = useContext(TokenTemporalContext);
  if (!valor) throw new Error("useTokenTemporal se usa dentro de <TokenTemporalProveedor>.");
  return valor;
}
