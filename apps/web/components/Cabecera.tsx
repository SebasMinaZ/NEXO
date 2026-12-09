"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useEquipo } from "../context/equipo";
import { useSesion } from "../context/sesion";
import { cerrarSesion } from "../lib/autenticacion";
import { aErrorUi, type ErrorUi } from "../lib/errorUi";
import estilos from "./Cabecera.module.css";

const URL_RETO = "https://frontend-ucaldas-yanethm.fly.dev/modulo-6/reto-nexo";

export function Cabecera() {
  const ruta = usePathname();
  const router = useRouter();
  const { sesion, limpiarSesion } = useSesion();
  const { ids } = useEquipo();
  const [saliendo, setSaliendo] = useState(false);
  const [errorSalida, setErrorSalida] = useState<ErrorUi | undefined>(undefined);
  const actual = (activo: boolean) => (activo ? "page" : undefined);

  // Salir: solo se cierra la sesión local si la API confirmó el cierre (204) o dijo que ya no valía (401).
  // Sin conexión no hay prueba de que el token se revocó: se muestra el error y se permite reintentar.
  const salir = async () => {
    if (!sesion) return;
    setSaliendo(true);
    setErrorSalida(undefined);
    try {
      await cerrarSesion(sesion.token);
      limpiarSesion();
      router.push("/ingresar");
    } catch (e: unknown) {
      const ui = aErrorUi(e);
      if (ui.status === 401) {
        limpiarSesion();
        router.push("/ingresar");
      } else {
        setErrorSalida(ui);
      }
    } finally {
      setSaliendo(false);
    }
  };

  return (
    <header className={estilos.cabecera}>
      <Link href="/" className={estilos.marca}>
        NEXO<span>Operations Network</span>
      </Link>
      <nav aria-label="Principal" className={estilos.navegacion}>
        <Link href="/" aria-current={actual(ruta === "/")}>
          Campaña
        </Link>
        <Link href="/formacion/1" aria-current={actual(ruta.startsWith("/formacion"))}>
          Sala de mando
          <b className={estilos.contador} aria-label={`${ids.length} integrantes en tu equipo`}>
            {ids.length}
          </b>
        </Link>
        <Link href="/catalogo" aria-current={actual(ruta.startsWith("/catalogo"))}>
          Catálogo
        </Link>
        {sesion && (
          <Link href="/equipos" aria-current={actual(ruta.startsWith("/equipos"))}>
            Mis equipos
          </Link>
        )}
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual(ruta === "/coordinacion")}>
            Coordinación
          </Link>
        )}
        <a href={URL_RETO} target="_blank" rel="noreferrer">
          El reto ↗
        </a>
      </nav>
      {sesion ? (
        <div className={estilos.sesion}>
          <span>{sesion.usuario.usuario}</span>
          <button type="button" className={estilos.accion} disabled={saliendo} onClick={() => void salir()}>
            {saliendo ? "Saliendo…" : errorSalida ? "Reintentar salir" : "Salir"}
          </button>
          {errorSalida && (
            <span role="alert" className={estilos.error}>
              {errorSalida.mensaje}
            </span>
          )}
        </div>
      ) : (
        <Link href="/ingresar" className={estilos.accion}>
          Ingresar
        </Link>
      )}
    </header>
  );
}
