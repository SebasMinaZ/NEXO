"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToken } from "../context/sesion";
import { useAccion } from "../hooks/useAccion";
import { useConsulta } from "../hooks/useConsulta";
import { asignarEquipo } from "../lib/consultas";
import { listarEquipos } from "../lib/equipos";
import { AvisoError } from "./AvisoError";

// Paso 22: elige uno de tus equipos y lo asigna a la misión con la mutación GraphQL asignarEquipo.
export function AsignarEquipo({ misionId }: { misionId: number }) {
  const token = useToken();
  const router = useRouter();
  const { consulta, recargar } = useConsulta(listarEquipos, undefined);
  const [equipoId, setEquipoId] = useState("");
  // Un 401 (que llega como extensions.status) limpia la sesión dentro de useAccion.
  const { error, pendiente, ejecutar } = useAccion();

  const asignar = async () => {
    const resultado = await ejecutar(() => asignarEquipo(token, { equipoId: Number(equipoId), misionId }));
    // Al asignar, /asignaciones vuelve a consultar la lista al abrirse.
    if (resultado.ok) router.push("/asignaciones");
  };

  return (
    <section aria-label="Asignar equipo">
      <h2>Asignar un equipo</h2>
      {consulta.estado === "sinToken" && (
        <p role="status">
          Inicia sesión para asignar un equipo: <Link href="/ingresar">Ingresar</Link>.
        </p>
      )}
      {consulta.estado === "cargando" && <p role="status">Cargando tus equipos…</p>}
      {consulta.estado === "error" && <AvisoError error={consulta.error} onReintentar={recargar} />}
      {consulta.estado === "listo" &&
        (consulta.datos.length === 0 ? (
          <p role="status">
            Aún no tienes equipos. Crea uno en <Link href="/equipos">Mis equipos</Link>.
          </p>
        ) : (
          <form
            onSubmit={evento => {
              evento.preventDefault();
              void asignar();
            }}
          >
            <p>
              <label>
                Equipo{" "}
                <select value={equipoId} onChange={evento => setEquipoId(evento.target.value)}>
                  <option value="">Elige un equipo</option>
                  {consulta.datos.map(equipo => (
                    <option key={equipo.id} value={equipo.id}>
                      {equipo.nombre}
                    </option>
                  ))}
                </select>
              </label>
            </p>
            <button type="submit" disabled={pendiente || equipoId === ""}>
              {pendiente ? "Asignando…" : "Asignar"}
            </button>
            {error && <AvisoError error={error} onReintentar={() => void asignar()} siempreReintentar />}
          </form>
        ))}
    </section>
  );
}
