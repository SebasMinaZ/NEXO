"use client";

import Link from "next/link";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { estadoDe } from "../lib/api";
import { crearEquipo, type Equipo } from "../lib/equipos";

type Envio =
  | { estado: "reposo" }
  | { estado: "guardando" }
  | { estado: "guardado"; equipo: Equipo }
  | { estado: "error"; mensaje: string; status?: number; sinConexion: boolean };

// Paso 17: formulario mínimo para crear un equipo con POST /equipos.
export function FormularioEquipo() {
  const { limpiarSesion } = useSesion();
  const [nombre, setNombre] = useState("");
  const [integrantes, setIntegrantes] = useState("");
  // TEMPORAL hasta el paso 19 (/ingresar): token pegado a mano. Vive solo en memoria.
  const [token, setToken] = useState("");
  const [envio, setEnvio] = useState<Envio>({ estado: "reposo" });

  const guardar = async () => {
    setEnvio({ estado: "guardando" });
    try {
      const ids = integrantes
        .split(",")
        .filter(parte => parte.trim() !== "")
        .map(Number);
      const equipo = await crearEquipo(token, { nombre, integrantes: ids });
      setEnvio({ estado: "guardado", equipo });
    } catch (error: unknown) {
      const status = estadoDe(error);
      // Una sesión inválida se descarta. Lo escrito en el formulario se conserva.
      if (status === 401) {
        setToken("");
        limpiarSesion();
      }
      // fetch rechaza con TypeError cuando no hay conexión.
      const sinConexion = error instanceof TypeError;
      const mensaje = sinConexion
        ? "No pudimos conectar con la API."
        : error instanceof Error
          ? error.message
          : String(error);
      setEnvio({ estado: "error", mensaje, status, sinConexion });
    }
  };

  return (
    <form
      onSubmit={evento => {
        evento.preventDefault();
        void guardar();
      }}
    >
      <p>
        <label>
          Nombre del equipo <input value={nombre} onChange={evento => setNombre(evento.target.value)} />
        </label>
      </p>
      <p>
        <label>
          IDs de héroes, separados por comas{" "}
          <input value={integrantes} onChange={evento => setIntegrantes(evento.target.value)} />
        </label>
      </p>
      <p>
        <label>
          Token de prueba (temporal){" "}
          <input type="password" autoComplete="off" value={token} onChange={evento => setToken(evento.target.value)} />
        </label>
      </p>
      <button type="submit" disabled={envio.estado === "guardando"}>
        {envio.estado === "guardando" ? "Guardando…" : "Guardar equipo"}
      </button>

      {envio.estado === "guardado" && (
        <p role="status">
          Equipo guardado: {envio.equipo.nombre} · ID {envio.equipo.id} · coste {envio.equipo.coste} · potencia{" "}
          {envio.equipo.potencia}
        </p>
      )}
      {envio.estado === "error" && (
        <div role="alert">
          <p>{envio.mensaje}</p>
          {envio.status === 401 && <Link href="/ingresar">Ingresar</Link>}
          {envio.sinConexion && (
            <button type="button" onClick={() => void guardar()}>
              Reintentar
            </button>
          )}
        </div>
      )}
    </form>
  );
}
