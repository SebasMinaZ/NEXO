"use client";

import { useEffect, useRef } from "react";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";
import { ArteHeroe } from "./ArteHeroe";
import estilos from "./ExpedienteHeroe.module.css";

type Props = {
  heroe: Heroe | null;
  enEquipo: boolean;
  onAlternar: (heroe: Heroe) => void;
  onCerrar: () => void;
};

const ESTADISTICAS = [
  ["Fuerza", "fuerza"],
  ["Intelecto", "inteligencia"],
  ["Velocidad", "velocidad"],
] as const;

// Expediente de un héroe en un <dialog> modal: Escape lo cierra, el foco queda dentro y vuelve a quien lo abrió.
export function ExpedienteHeroe({ heroe, enEquipo, onAlternar, onCerrar }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    if (heroe && !elemento.open) elemento.showModal();
    if (!heroe && elemento.open) elemento.close();
  }, [heroe]);

  return (
    <dialog
      ref={dialogo}
      className={estilos.expediente}
      aria-labelledby="expediente-titulo"
      onClose={onCerrar}
      onClick={evento => {
        if (evento.target === evento.currentTarget) onCerrar();
      }}
    >
      {heroe && (
        <div className={estilos.contenido}>
          <ArteHeroe heroe={heroe} lamina="cuerpo" className={estilos.cuerpo} />
          <div className={estilos.datos}>
            <button type="button" className={estilos.cerrar} onClick={onCerrar}>
              Cerrar ×
            </button>
            <p className="kicker">Expediente · {heroe.rol}</p>
            <h2 id="expediente-titulo">{heroe.nombre}</h2>
            {heroe.poder && <p className={estilos.poder}>Poder: {heroe.poder}</p>}
            {heroe.descripcion && <p>{heroe.descripcion}</p>}
            <dl className={estilos.cifras}>
              <div>
                <dt>Coste</dt>
                <dd>{heroe.coste} cr.</dd>
              </div>
              <div>
                <dt>Potencia</dt>
                <dd>{resumirEquipo([heroe]).potencia}</dd>
              </div>
            </dl>
            <div className={estilos.estadisticas}>
              {ESTADISTICAS.map(([etiqueta, campo]) => (
                <div key={campo}>
                  <span>
                    {etiqueta}
                    <b>{heroe[campo]}</b>
                  </span>
                  <meter min={0} max={100} value={heroe[campo]} aria-label={`${etiqueta} de ${heroe.nombre}`} />
                </div>
              ))}
            </div>
            <button
              type="button"
              className={estilos.reclutar}
              aria-pressed={enEquipo}
              onClick={() => onAlternar(heroe)}
            >
              {enEquipo ? "✓ En equipo · retirar" : "+ Reclutar agente"}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
