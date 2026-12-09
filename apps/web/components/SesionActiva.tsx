"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSesion } from "../context/sesion";
import { obtenerUsuarioActual } from "../lib/autenticacion";
import { aErrorUi, type ErrorUi } from "../lib/errorUi";
import { AvisoError } from "./AvisoError";

// Se muestra en /ingresar cuando ya hay sesión. Confirma con GET /auth/me que el token sigue valiendo
// y actualiza el usuario del Context con lo que responde la API.
export function SesionActiva() {
  const { sesion, actualizarUsuario, limpiarSesion } = useSesion();
  const token = sesion?.token ?? "";
  const [error, setError] = useState<ErrorUi | undefined>(undefined);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (token === "") return;
    // Si se cierra la sesión antes de que llegue la respuesta, `vigente` queda en false y se descarta.
    let vigente = true;
    obtenerUsuarioActual(token).then(
      usuario => {
        if (!vigente) return;
        setError(undefined);
        actualizarUsuario(usuario);
      },
      (e: unknown) => {
        if (!vigente) return;
        const ui = aErrorUi(e);
        // 401: la sesión ya no vale; al limpiarla, /ingresar vuelve a mostrar el formulario.
        if (ui.status === 401) limpiarSesion();
        else setError(ui);
      },
    );
    return () => {
      vigente = false;
    };
  }, [token, intento, actualizarUsuario, limpiarSesion]);

  if (!sesion) return null;
  return (
    <section>
      <p role="status">
        Conectado como {sesion.usuario.usuario} · rol {sesion.usuario.rol}
      </p>
      {error && (
        <AvisoError
          error={error}
          onReintentar={() => {
            setError(undefined);
            setIntento(n => n + 1);
          }}
        />
      )}
      <p>
        <Link href="/equipos">Ir a mis equipos</Link>
      </p>
    </section>
  );
}
