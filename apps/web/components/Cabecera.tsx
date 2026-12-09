"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { cerrarSesion } from "../lib/autenticacion";
import { aErrorUi, type ErrorUi } from "../lib/errorUi";

const enlaces = [
  { href: "/", texto: "Campaña" },
  { href: "/catalogo", texto: "Catálogo" },
  { href: "/equipos", texto: "Mis equipos" },
];

export function Cabecera() {
  const ruta = usePathname();
  const router = useRouter();
  const { sesion, limpiarSesion } = useSesion();
  const [saliendo, setSaliendo] = useState(false);
  const [errorSalida, setErrorSalida] = useState<ErrorUi | undefined>(undefined);
  const actual = (href: string) => (ruta === href ? "page" : undefined);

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
    <header className="cabecera-app">
      <Link href="/" className="marca">
        NEXO
      </Link>
      <nav aria-label="Principal">
        {enlaces.map(enlace => (
          <Link key={enlace.href} href={enlace.href} aria-current={actual(enlace.href)}>
            {enlace.texto}
          </Link>
        ))}
        {sesion?.usuario.rol === "coordinador" && (
          <Link href="/coordinacion" aria-current={actual("/coordinacion")}>
            Coordinación
          </Link>
        )}
      </nav>
      {sesion ? (
        <div className="sesion-app">
          <span>{sesion.usuario.usuario}</span>
          <button type="button" className="boton-primario" disabled={saliendo} onClick={() => void salir()}>
            {saliendo ? "Saliendo…" : errorSalida ? "Reintentar salir" : "Salir"}
          </button>
          {errorSalida && <span role="alert">{errorSalida.mensaje}</span>}
        </div>
      ) : (
        <Link href="/ingresar" className="boton-primario">
          Ingresar
        </Link>
      )}
    </header>
  );
}
