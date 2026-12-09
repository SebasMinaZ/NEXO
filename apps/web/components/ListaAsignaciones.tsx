"use client";

import Link from "next/link";
import { useState } from "react";
import { useAccion } from "../hooks/useAccion";
import { useConsulta } from "../hooks/useConsulta";
import { useToken } from "../context/sesion";
import { crearAsignacion, eliminarAsignacion, listarAsignaciones, type Asignacion } from "../lib/asignaciones";
import { AvisoError } from "./AvisoError";

// Paso 18: lista de asignaciones, formulario para crear y botón para eliminar.
export function ListaAsignaciones() {
  const token = useToken();
  const { consulta, recargar } = useConsulta(listarAsignaciones, undefined);
  const [equipoId, setEquipoId] = useState("");
  const [misionId, setMisionId] = useState("");
  const [creada, setCreada] = useState<Asignacion | undefined>(undefined);
  const crear = useAccion();
  const borrar = useAccion({ alNoDisponible: recargar });

  const guardar = async () => {
    const resultado = await crear.ejecutar(() =>
      crearAsignacion(token, { equipoId: Number(equipoId), misionId: Number(misionId) }),
    );
    if (resultado.ok) {
      setCreada(resultado.valor);
      recargar();
    }
  };
  const eliminar = async (id: number) => {
    const resultado = await borrar.ejecutar(() => eliminarAsignacion(token, id));
    if (resultado.ok) recargar();
  };

  return (
    <>
      {consulta.estado === "sinToken" && (
        <p role="status">
          Inicia sesión para ver tus asignaciones: <Link href="/ingresar">Ingresar</Link>.
        </p>
      )}
      {consulta.estado === "cargando" && <p role="status">Cargando asignaciones…</p>}
      {consulta.estado === "error" && <AvisoError error={consulta.error} onReintentar={recargar} />}
      {consulta.estado === "listo" &&
        (consulta.datos.length === 0 ? (
          <p role="status">Aún no tienes asignaciones.</p>
        ) : (
          <ul>
            {consulta.datos.map(asignacion => (
              <li key={asignacion.id}>
                <Link href={`/asignaciones/${asignacion.id}`}>Asignación {asignacion.id}</Link> · equipo{" "}
                {asignacion.equipoId} · misión {asignacion.misionId}{" "}
                <button
                  type="button"
                  aria-label={`Eliminar asignación ${asignacion.id}`}
                  disabled={borrar.pendiente}
                  onClick={() => void eliminar(asignacion.id)}
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        ))}
      {borrar.error && <AvisoError error={borrar.error} />}
      {consulta.estado !== "sinToken" && (
        <form
          onSubmit={evento => {
            evento.preventDefault();
            void guardar();
          }}
        >
          <h2>Crear asignación</h2>
          <p>
            <label>
              ID del equipo <input value={equipoId} onChange={evento => setEquipoId(evento.target.value)} />
            </label>
          </p>
          <p>
            <label>
              ID de la misión <input value={misionId} onChange={evento => setMisionId(evento.target.value)} />
            </label>
          </p>
          <button type="submit" disabled={crear.pendiente}>
            {crear.pendiente ? "Guardando…" : "Crear asignación"}
          </button>
          {creada && <p role="status">Asignación creada: ID {creada.id}</p>}
          {crear.error && <AvisoError error={crear.error} onReintentar={() => void guardar()} />}
        </form>
      )}
      <p>
        <Link href="/equipos">← Volver a mis equipos</Link>
      </p>
    </>
  );
}
