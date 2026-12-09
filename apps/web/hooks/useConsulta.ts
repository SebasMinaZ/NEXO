"use client";

import { useEffect, useState } from "react";
import { useTokenTemporal } from "../context/tokenTemporal";
import { aErrorUi, type ErrorUi } from "../lib/errorUi";

type Resultado<T> = { estado: "cargando" } | { estado: "listo"; datos: T } | { estado: "error"; error: ErrorUi };
export type Consulta<T> = { estado: "sinToken" } | Resultado<T>;

// Paso 18: pide un dato privado con el token y expone carga, error y reintento.
// Con un 401 borra el token; `recargar` vuelve a consultar (por ejemplo, después de escribir).
export function useConsulta<T, A>(cargar: (token: string, argumento: A) => Promise<T>, argumento: A) {
  const { token, cambiarToken } = useTokenTemporal();
  const [resultado, setResultado] = useState<Resultado<T>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (token === "") return;
    let vigente = true;
    cargar(token, argumento).then(
      datos => {
        if (vigente) setResultado({ estado: "listo", datos });
      },
      (error: unknown) => {
        if (!vigente) return;
        const ui = aErrorUi(error);
        if (ui.status === 401) cambiarToken("");
        setResultado({ estado: "error", error: ui });
      },
    );
    return () => {
      vigente = false;
    };
  }, [token, cargar, argumento, intento, cambiarToken]);

  const recargar = () => {
    setResultado({ estado: "cargando" });
    setIntento(n => n + 1);
  };
  const consulta: Consulta<T> = token === "" && resultado.estado === "cargando" ? { estado: "sinToken" } : resultado;
  return { consulta, recargar };
}
