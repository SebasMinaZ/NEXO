"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccion } from "../hooks/useAccion";
import { useConsulta } from "../hooks/useConsulta";
import { useTokenTemporal } from "../context/tokenTemporal";
import {
  actualizarAsignacion,
  eliminarAsignacion,
  obtenerAsignacion,
  reemplazarAsignacion,
  type Asignacion,
} from "../lib/asignaciones";
import { AvisoError } from "./AvisoError";

// Formularios de edición: PATCH cambia la misión; PUT envía equipoId y misionId. Lo escrito se conserva si hay error.
function Edicion({ asignacion, alCambiar }: { asignacion: Asignacion; alCambiar: () => void }) {
  const { token } = useTokenTemporal();
  const [mision, setMision] = useState(String(asignacion.misionId));
  const [equipoCompleto, setEquipoCompleto] = useState(String(asignacion.equipoId));
  const [misionCompleta, setMisionCompleta] = useState(String(asignacion.misionId));
  const parcial = useAccion({ alNoDisponible: alCambiar });
  const completo = useAccion({ alNoDisponible: alCambiar });

  const editarMision = async () => {
    const resultado = await parcial.ejecutar(() =>
      actualizarAsignacion(token, asignacion.id, { misionId: Number(mision) }),
    );
    if (resultado.ok) alCambiar();
  };
  const reemplazar = async () => {
    const resultado = await completo.ejecutar(() =>
      reemplazarAsignacion(token, asignacion.id, {
        equipoId: Number(equipoCompleto),
        misionId: Number(misionCompleta),
      }),
    );
    if (resultado.ok) alCambiar();
  };

  return (
    <>
      <form
        onSubmit={evento => {
          evento.preventDefault();
          void editarMision();
        }}
      >
        <h2>Cambiar misión</h2>
        <p>
          <label>
            ID de la misión <input value={mision} onChange={evento => setMision(evento.target.value)} />
          </label>
        </p>
        <button type="submit" disabled={parcial.pendiente}>
          Guardar misión
        </button>
        {parcial.error && <AvisoError error={parcial.error} onReintentar={() => void editarMision()} />}
      </form>
      <form
        onSubmit={evento => {
          evento.preventDefault();
          void reemplazar();
        }}
      >
        <h2>Reemplazar equipo y misión</h2>
        <p>
          <label>
            Nuevo ID del equipo{" "}
            <input value={equipoCompleto} onChange={evento => setEquipoCompleto(evento.target.value)} />
          </label>
        </p>
        <p>
          <label>
            Nuevo ID de la misión{" "}
            <input value={misionCompleta} onChange={evento => setMisionCompleta(evento.target.value)} />
          </label>
        </p>
        <button type="submit" disabled={completo.pendiente}>
          Reemplazar asignación
        </button>
        {completo.error && <AvisoError error={completo.error} onReintentar={() => void reemplazar()} />}
      </form>
    </>
  );
}

// Paso 18: detalle de una asignación por ID, con PATCH, PUT y eliminación.
export function FichaAsignacion({ id }: { id: number }) {
  const { token } = useTokenTemporal();
  const router = useRouter();
  const { consulta, recargar } = useConsulta(obtenerAsignacion, id);
  const borrado = useAccion();

  const eliminar = async () => {
    const resultado = await borrado.ejecutar(() => eliminarAsignacion(token, id));
    if (resultado.ok) router.push("/asignaciones");
  };

  return (
    <>
      <p>
        <Link href="/asignaciones">← Volver a asignaciones</Link>
      </p>
      {consulta.estado === "sinToken" && (
        <p role="status">
          Pega un token de prueba para ver esta asignación, o <Link href="/ingresar">ingresa</Link>.
        </p>
      )}
      {consulta.estado === "cargando" && <p role="status">Cargando asignación…</p>}
      {consulta.estado === "error" && <AvisoError error={consulta.error} onReintentar={recargar} />}
      {consulta.estado === "listo" && (
        <>
          <ul>
            <li>ID {consulta.datos.id}</li>
            <li>Equipo: {consulta.datos.equipoId}</li>
            <li>Misión: {consulta.datos.misionId}</li>
          </ul>
          <Edicion asignacion={consulta.datos} alCambiar={recargar} />
          <button type="button" disabled={borrado.pendiente} onClick={() => void eliminar()}>
            Eliminar asignación
          </button>
          {borrado.error && <AvisoError error={borrado.error} />}
        </>
      )}
    </>
  );
}
