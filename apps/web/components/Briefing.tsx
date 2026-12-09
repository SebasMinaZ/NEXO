"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { IMAGEN_MISIONES } from "../lib/imagenes";
import type { MisionCampana } from "../lib/misiones";
import estilos from "./Briefing.module.css";

type Props = {
  mision: MisionCampana | null;
  onCerrar: () => void;
};

// Briefing de la misión en un <dialog> modal. El navegador atrapa el foco dentro, cierra con Escape y
// devuelve el foco al botón que lo abrió; aquí solo se abre, se cierra y se cierra al pulsar el fondo.
export function Briefing({ mision, onCerrar }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    if (mision && !elemento.open) elemento.showModal();
    if (!mision && elemento.open) elemento.close();
  }, [mision]);

  return (
    <dialog
      ref={dialogo}
      className={estilos.briefing}
      aria-labelledby="briefing-titulo"
      onClose={onCerrar}
      onClick={evento => {
        if (evento.target === evento.currentTarget) onCerrar();
      }}
    >
      {mision && (
        <>
          <div className={estilos.portada}>
            <Image
              src={IMAGEN_MISIONES}
              alt="Ciudad Nexo, escenario de las operaciones de rescate"
              fill
              sizes="(min-width: 900px) 900px, 100vw"
              className={estilos.imagen}
            />
            <button type="button" className={estilos.cerrar} onClick={onCerrar}>
              Cerrar ×
            </button>
            <div className={estilos.titular}>
              <span>Expediente de misión / {String(mision.id).padStart(2, "0")}</span>
              <h2 id="briefing-titulo">{mision.nombre}</h2>
              <p>{mision.riesgo ? `Riesgo ${mision.riesgo.toLowerCase()} · ` : ""}Ciudad Nexo</p>
            </div>
          </div>
          <div className={estilos.cuerpo}>
            <div className={estilos.objetivo}>
              <span className={estilos.etiqueta}>Tu objetivo</span>
              <p className={estilos.frase}>
                {mision.descripcion ?? "Prepara un equipo que cumpla las condiciones de la misión."}
              </p>
              <p className={estilos.explicacion}>
                Tu tarea es preparar un equipo que pueda atender esta operación. La misión queda lista cuando cumples{" "}
                <strong>las cuatro condiciones</strong>.
              </p>
            </div>
            <section aria-labelledby="condiciones-titulo">
              <h3 id="condiciones-titulo">Condiciones para completar la misión</h3>
              <div className={estilos.condiciones}>
                <dl>
                  <div>
                    <dt>Integrantes</dt>
                    <dd>
                      2–4 <span>héroes</span>
                    </dd>
                    <small>Sin repetir personajes</small>
                  </div>
                  <div>
                    <dt>Presupuesto máximo</dt>
                    <dd>
                      {mision.presupuesto} <span>créditos</span>
                    </dd>
                    <small>Suma del coste del equipo</small>
                  </div>
                  <div>
                    <dt>Potencia mínima</dt>
                    <dd>
                      {mision.objetivo} <span>puntos</span>
                    </dd>
                    <small>Potencia combinada</small>
                  </div>
                </dl>
                <div className={estilos.rolesRequeridos}>
                  <span>Roles obligatorios</span>
                  <div>
                    {mision.rolesRequeridos.map(rol => (
                      <strong key={rol}>{rol}</strong>
                    ))}
                  </div>
                  <p>Incluye al menos un héroe de cada rol.</p>
                </div>
              </div>
            </section>
            <details className={estilos.formula}>
              <summary>¿Cómo se calcula la potencia?</summary>
              <p>
                Cada héroe aporta el promedio de su fuerza, inteligencia y velocidad. Sumamos los promedios del equipo y
                redondeamos el total al final. No es el precio del héroe.
              </p>
              <code>Potencia = redondear(Σ (fuerza + inteligencia + velocidad) / 3)</code>
            </details>
            <div className={estilos.pasos}>
              <span>
                <b>1</b>Elige de 2 a 4 héroes
              </span>
              <span>
                <b>2</b>Ajusta coste y roles
              </span>
              <span>
                <b>3</b>Valida tu formación
              </span>
            </div>
          </div>
          <div className={estilos.acciones}>
            <p>Puedes cambiar los integrantes mientras preparas la misión.</p>
            <Link href={`/formacion/${mision.id}`} className={estilos.formar}>
              Formar equipo para esta misión <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </>
      )}
    </dialog>
  );
}
