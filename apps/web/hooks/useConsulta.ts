"use client";

import { useEffect, useState } from "react";
import { useSesion } from "../context/sesion";
import { aErrorUi, type ErrorUi } from "../lib/errorUi";

type Resultado<T> = { estado: "cargando" } | { estado: "listo"; datos: T } | { estado: "error"; error: ErrorUi };
export type Consulta<T> = { estado: "sinToken" } | Resultado<T>;

// Pide un dato privado con el token de la sesión y expone carga, error y reintento.
// Un 401 limpia la sesión; `recargar` vuelve a consultar (por ejemplo, después de escribir).
export function useConsulta<T, A>(cargar: (token: string, argumento: A) => Promise<T>, argumento: A) {
  const { sesion, limpiarSesion } = useSesion();
  const token = sesion?.token ?? "";
  const [resultado, setResultado] = useState<Resultado<T>>({ estado: "cargando" });
  const [tokenVisto, setTokenVisto] = useState(token);
  const [intento, setIntento] = useState(0);

  // Si cambia la sesión (salir o entrar con otra cuenta) se descartan los datos privados anteriores.
  if (tokenVisto !== token) {
    setTokenVisto(token);
    setResultado({ estado: "cargando" });
  }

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
        if (ui.status === 401) limpiarSesion();
        setResultado({ estado: "error", error: ui });
      },
    );
    return () => {
      vigente = false;
    };
  }, [token, cargar, argumento, intento, limpiarSesion]);

  const recargar = () => {
    setResultado({ estado: "cargando" });
    setIntento(n => n + 1);
  };
  const consulta: Consulta<T> = token === "" ? { estado: "sinToken" } : resultado;
  return { consulta, recargar };
}
