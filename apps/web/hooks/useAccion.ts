"use client";

import { useState } from "react";
import { useTokenTemporal } from "../context/tokenTemporal";
import { aErrorUi, type ErrorUi } from "../lib/errorUi";

type Opciones = {
  /** Texto propio para un status concreto (por ejemplo, el 409 al eliminar un equipo). */
  mensajes?: Partial<Record<number, string>>;
  /** Se llama cuando el recurso ya no está disponible (404), para volver a consultar la lista. */
  alNoDisponible?: () => void;
};

// Paso 18: ejecuta una escritura (POST, PUT, PATCH o DELETE) y guarda su error para mostrarlo.
// Con un 401 borra el token. Lo que el usuario escribió no se toca: el hook solo guarda el error.
export function useAccion({ mensajes, alNoDisponible }: Opciones = {}) {
  const { cambiarToken } = useTokenTemporal();
  const [error, setError] = useState<ErrorUi | undefined>(undefined);
  const [pendiente, setPendiente] = useState(false);

  async function ejecutar<T>(accion: () => Promise<T>): Promise<{ ok: true; valor: T } | { ok: false }> {
    setPendiente(true);
    setError(undefined);
    try {
      const valor = await accion();
      return { ok: true, valor };
    } catch (e: unknown) {
      const ui = aErrorUi(e, mensajes);
      if (ui.status === 401) cambiarToken("");
      if (ui.status === 404) alNoDisponible?.();
      setError(ui);
      return { ok: false };
    } finally {
      setPendiente(false);
    }
  }

  return { error, pendiente, ejecutar };
}
