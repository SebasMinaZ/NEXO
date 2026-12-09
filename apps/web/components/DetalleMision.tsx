"use client";

import { useEffect, useState } from "react";
import { consultarMision, type Mision } from "../lib/consultas";
import { aErrorUi, type ErrorUi } from "../lib/errorUi";
import { AvisoError } from "./AvisoError";

type Estado = { estado: "cargando" } | { estado: "listo"; mision: Mision } | { estado: "error"; error: ErrorUi };

// Paso 22: detalle de la misión con GraphQL (consultarMision). Es una consulta pública: no lleva token.
export function DetalleMision({ misionId }: { misionId: number }) {
  const [resultado, setResultado] = useState<Estado>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    // Si la persona sale de la página antes de que llegue la respuesta, `vigente` queda en false y se descarta.
    let vigente = true;
    consultarMision(misionId).then(
      mision => {
        if (vigente) setResultado({ estado: "listo", mision });
      },
      (error: unknown) => {
        if (vigente) setResultado({ estado: "error", error: aErrorUi(error) });
      },
    );
    return () => {
      vigente = false;
    };
  }, [misionId, intento]);

  const reintentar = () => {
    setResultado({ estado: "cargando" });
    setIntento(n => n + 1);
  };

  return (
    <section aria-label="Detalle de la misión">
      {resultado.estado === "cargando" && <p role="status">Cargando misión…</p>}
      {resultado.estado === "error" && <AvisoError error={resultado.error} onReintentar={reintentar} />}
      {resultado.estado === "listo" && (
        <>
          <h2>{resultado.mision.nombre}</h2>
          <p>Lugar: {resultado.mision.lugar.nombre}</p>
          <h3>Héroes de la misión</h3>
          {resultado.mision.heroes.length === 0 ? (
            <p>Esta misión no tiene héroes.</p>
          ) : (
            <ul>
              {resultado.mision.heroes.map(heroe => (
                <li key={heroe.id}>
                  {heroe.nombre} · {heroe.rol}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
