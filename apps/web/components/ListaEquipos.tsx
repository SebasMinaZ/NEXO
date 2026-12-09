"use client";

import Link from "next/link";
import { useConsulta } from "../hooks/useConsulta";
import { useAccion } from "../hooks/useAccion";
import { useTokenTemporal } from "../context/tokenTemporal";
import { eliminarEquipo, listarEquipos } from "../lib/equipos";
import { AvisoError } from "./AvisoError";
import { FormularioEquipo } from "./FormularioEquipo";

// Paso 18: lista de equipos, formulario para crear y botón para eliminar. Siempre muestra lo que confirma la API.
export function ListaEquipos() {
  const { token } = useTokenTemporal();
  const { consulta, recargar } = useConsulta(listarEquipos, undefined);
  const { error, pendiente, ejecutar } = useAccion({
    mensajes: { 409: "Primero elimina sus asignaciones" },
    alNoDisponible: recargar,
  });

  const eliminar = async (id: number) => {
    const resultado = await ejecutar(() => eliminarEquipo(token, id));
    if (resultado.ok) recargar();
  };

  return (
    <>
      {consulta.estado === "sinToken" && (
        <p role="status">
          Pega un token de prueba para ver tus equipos, o <Link href="/ingresar">ingresa</Link>.
        </p>
      )}
      {consulta.estado === "cargando" && <p role="status">Cargando equipos…</p>}
      {consulta.estado === "error" && <AvisoError error={consulta.error} onReintentar={recargar} />}
      {consulta.estado === "listo" &&
        (consulta.datos.length === 0 ? (
          <p role="status">Aún no tienes equipos.</p>
        ) : (
          <ul>
            {consulta.datos.map(equipo => (
              <li key={equipo.id}>
                <Link href={`/equipos/${equipo.id}`}>{equipo.nombre}</Link> · coste {equipo.coste} · potencia{" "}
                {equipo.potencia}{" "}
                <button
                  type="button"
                  aria-label={`Eliminar ${equipo.nombre}`}
                  disabled={pendiente}
                  onClick={() => void eliminar(equipo.id)}
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        ))}
      {error && <AvisoError error={error} />}
      <FormularioEquipo onGuardado={recargar} />
      <p>
        <Link href="/asignaciones">Ver asignaciones</Link>
      </p>
    </>
  );
}
