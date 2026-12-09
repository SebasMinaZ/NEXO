import { createContext, useContext, useReducer } from "react";
import type { Dispatch, ReactNode } from "react";
import { equipoReducer } from "../../../packages/dominio/equipoReducer";
import type { Accion } from "../../../packages/dominio/equipoReducer";

// Paso 10: estado global del equipo. Solo guarda IDs; los datos de cada héroe están en el catálogo.
const ContextoEquipo = createContext<{ ids: number[]; despachar: Dispatch<Accion> } | null>(null);

export function ProveedorEquipo({ children }: { children: ReactNode }) {
  const [ids, despachar] = useReducer(equipoReducer, []);
  return <ContextoEquipo.Provider value={{ ids, despachar }}>{children}</ContextoEquipo.Provider>;
}

export function useEquipo() {
  const contexto = useContext(ContextoEquipo);
  if (!contexto) throw new Error("useEquipo debe usarse dentro de ProveedorEquipo");
  return contexto;
}
