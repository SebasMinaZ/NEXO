"use client";

import Image from "next/image";
import { useState } from "react";
import { IMAGEN_MISIONES } from "../lib/imagenes";
import { DESCRIPCION_POR_DEFECTO, RIESGO_POR_DEFECTO, type MisionCampana } from "../lib/misiones";
import { Briefing } from "./Briefing";
import estilos from "./Misiones.module.css";

// Cada misión muestra un tramo distinto de la misma imagen de la ciudad (centro, izquierda y derecha).
const POSICIONES = [estilos.centro, estilos.izquierda, estilos.derecha];

const numeroOperacion = (id: number) => String(id).padStart(2, "0");

export function Misiones({ misiones }: { misiones: MisionCampana[] }) {
  // La misión «en planificación» es la última que abriste; al empezar, la primera de la lista.
  const [activaId, setActivaId] = useState<number | undefined>(misiones[0]?.id);
  const [abierta, setAbierta] = useState<MisionCampana | null>(null);

  if (misiones.length === 0) return <p role="status">Todavía no hay misiones disponibles.</p>;

  return (
    <>
      <ul className={estilos.rejilla}>
        {misiones.map(mision => {
          const activa = mision.id === activaId;
          return (
            <li key={mision.id}>
              <button
                type="button"
                className={`${estilos.tarjeta} ${activa ? estilos.activa : ""}`}
                aria-haspopup="dialog"
                onClick={() => {
                  setActivaId(mision.id);
                  setAbierta(mision);
                }}
              >
                <div className={estilos.escenario}>
                  <Image
                    src={IMAGEN_MISIONES}
                    alt=""
                    fill
                    sizes="(min-width: 1440px) 480px, (min-width: 900px) 33vw, (min-width: 600px) 50vw, 100vw"
                    className={`${estilos.imagen} ${POSICIONES[(mision.id - 1) % POSICIONES.length]}`}
                  />
                  <span className={estilos.chip}>Riesgo {(mision.riesgo ?? RIESGO_POR_DEFECTO).toLowerCase()}</span>
                  {activa && <span className={`${estilos.chip} ${estilos.elegida}`}>En planificación</span>}
                </div>
                <div className={estilos.resumen}>
                  <small className={estilos.operacion}>Operación {numeroOperacion(mision.id)}</small>
                  <h3>{mision.nombre}</h3>
                  <p className={estilos.descripcion}>{mision.descripcion ?? DESCRIPCION_POR_DEFECTO}</p>
                  <div className={estilos.cifras}>
                    <span>
                      <b>2–4</b>héroes
                    </span>
                    <span>
                      <b>{mision.presupuesto}</b>créditos máx.
                    </span>
                    <span>
                      <b>{mision.objetivo}</b>potencia mín.
                    </span>
                  </div>
                  <div className={estilos.roles}>
                    <span>Necesitas</span>
                    {mision.rolesRequeridos.map(rol => (
                      <strong key={rol}>{rol}</strong>
                    ))}
                  </div>
                  <span className={estilos.abrir}>
                    Ver briefing y requisitos <span aria-hidden="true">↗</span>
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
      <Briefing key={abierta?.id ?? "cerrado"} mision={abierta} onCerrar={() => setAbierta(null)} />
    </>
  );
}
