"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import type { Sesion, Usuario } from "../lib/autenticacion";

export type { Sesion, Usuario };

type ValorSesion = {
  sesion: Sesion | null;
  guardarSesion: (sesion: Sesion) => void;
  actualizarUsuario: (usuario: Usuario) => void;
  limpiarSesion: () => void;
};

const SesionContext = createContext<ValorSesion | null>(null);

// La API docente pide guardar el token solo en memoria: nada de localStorage ni cookies.
// Al recargar la página la sesión se pierde y hay que volver a ingresar (paso 19).
export function SesionProveedor({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(null);
  // useCallback no es por rendimiento: los efectos que usan estas funciones las tienen como dependencia
  // y, si cambiaran en cada render, repetirían la petición sin parar.
  const actualizarUsuario = useCallback(
    (usuario: Usuario) => setSesion(actual => actual && { ...actual, usuario }),
    [],
  );
  const limpiarSesion = useCallback(() => setSesion(null), []);
  return (
    <SesionContext.Provider value={{ sesion, guardarSesion: setSesion, actualizarUsuario, limpiarSesion }}>
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const valor = useContext(SesionContext);
  if (!valor) throw new Error("useSesion se usa dentro de <SesionProveedor>.");
  return valor;
}

/** El token de la sesión, o "" si no hay sesión. */
export function useToken() {
  return useSesion().sesion?.token ?? "";
}
