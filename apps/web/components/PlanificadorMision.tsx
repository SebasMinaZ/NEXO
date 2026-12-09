"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useToken } from "../context/sesion";
import { useAccion } from "../hooks/useAccion";
import { asignarEquipo } from "../lib/consultas";
import { crearEquipo, type Equipo } from "../lib/equipos";
import { equipoSchema } from "../lib/formulario";
import { DESCRIPCION_POR_DEFECTO, RIESGO_POR_DEFECTO, type MisionCampana } from "../lib/misiones";
import { ArteHeroe } from "./ArteHeroe";
import { AvisoError } from "./AvisoError";
import estilos from "./PlanificadorMision.module.css";

type Props = {
  mision: MisionCampana;
  equipo: Heroe[];
  onRetirar: (heroe: Heroe) => void;
  onVaciar: () => void;
  onVerRequisitos: () => void;
};

const PLAZAS = [0, 1, 2, 3];

type Requisito = { cumplido: boolean; texto: string };

// Panel lateral: resume el equipo contra los requisitos de la misión y, cuando se cumplen, lo guarda y lo asigna.
export function PlanificadorMision({ mision, equipo, onRetirar, onVaciar, onVerRequisitos }: Props) {
  const token = useToken();
  const router = useRouter();
  const { error, pendiente, ejecutar } = useAccion();
  const [nombre, setNombre] = useState("");
  const [errorNombre, setErrorNombre] = useState<string | undefined>(undefined);
  // Si el equipo se creó pero la asignación falló, el reintento solo repite la asignación.
  const [creado, setCreado] = useState<Equipo | undefined>(undefined);

  const { coste, potencia, roles } = resumirEquipo(equipo);
  const requisitos: Requisito[] = [
    {
      cumplido: equipo.length >= 2,
      texto: `${equipo.length} de 4 plazas · mínimo 2`,
    },
    {
      cumplido: coste <= mision.presupuesto,
      texto:
        coste <= mision.presupuesto
          ? `${mision.presupuesto - coste} créditos disponibles`
          : `Superas el presupuesto por ${coste - mision.presupuesto} créditos`,
    },
    {
      cumplido: potencia >= mision.objetivo,
      texto:
        potencia >= mision.objetivo
          ? `Potencia suficiente (${potencia} de ${mision.objetivo})`
          : `Faltan ${mision.objetivo - potencia} puntos de potencia`,
    },
    ...mision.rolesRequeridos.map(rol => ({ cumplido: roles.includes(rol), texto: rol })),
  ];
  const listo = requisitos.every(requisito => requisito.cumplido);

  const guardar = async () => {
    // Mismas reglas del paso 20: nombre de 3 a 60 caracteres y de 2 a 4 integrantes distintos.
    const validado = equipoSchema.safeParse({ nombre, integrantes: equipo.map(heroe => heroe.id) });
    if (!validado.success) {
      setErrorNombre(validado.error.issues[0]?.message);
      return;
    }
    setErrorNombre(undefined);
    const resultado = await ejecutar(async () => {
      const guardado = creado ?? (await crearEquipo(token, validado.data));
      setCreado(guardado);
      return asignarEquipo(token, { equipoId: guardado.id, misionId: mision.id });
    });
    if (resultado.ok) {
      onVaciar();
      router.push("/asignaciones");
    }
  };

  return (
    <aside className={estilos.panel} aria-label="Planificador de misión">
      <div className={estilos.cabecera}>
        <span>Planificador de misión</span>
        <span className={estilos.estado}>{listo ? "Lista para desplegar" : "En preparación"}</span>
      </div>
      <h2>{mision.nombre}</h2>
      <p className={estilos.descripcion}>{mision.descripcion ?? DESCRIPCION_POR_DEFECTO}</p>
      <button type="button" className={estilos.enlace} onClick={onVerRequisitos}>
        Ver requisitos de esta misión ↗
      </button>
      <div className={estilos.recordatorio}>
        <span>2–4 héroes</span>
        <span>Máx. {mision.presupuesto} cr.</span>
        <span>Mín. {mision.objetivo} pts</span>
        <p>
          Roles: <strong>{mision.rolesRequeridos.join(" + ")}</strong>
        </p>
      </div>
      <div className={estilos.nivel}>
        <span>
          Riesgo <b>{mision.riesgo ?? RIESGO_POR_DEFECTO}</b>
        </span>
        <span>
          Objetivo <b>{mision.objetivo} pts</b>
        </span>
      </div>

      <div className={estilos.subtitulo}>
        <h3>Tu formación</h3>
        <span>{equipo.length}/4</span>
        <button type="button" onClick={onVaciar} disabled={equipo.length === 0}>
          Vaciar
        </button>
      </div>
      <ul className={estilos.puestos}>
        {PLAZAS.map(plaza => {
          const heroe = equipo[plaza];
          return heroe ? (
            <li key={plaza}>
              <ArteHeroe heroe={heroe} lamina="retrato" className={estilos.retrato} />
              <div className={estilos.miembro}>
                <strong>{heroe.nombre}</strong>
                <small>
                  {heroe.rol} · {heroe.coste} cr.
                </small>
              </div>
              <button type="button" aria-label={`Retirar a ${heroe.nombre}`} onClick={() => onRetirar(heroe)}>
                ×
              </button>
            </li>
          ) : (
            <li key={plaza}>
              <span className={estilos.plaza} aria-hidden="true">
                +
              </span>
              <span>Recluta un agente</span>
            </li>
          );
        })}
      </ul>

      <div className={estilos.indicador}>
        <div>
          <span>Presupuesto</span>
          <strong className={coste > mision.presupuesto ? estilos.excedido : ""}>
            {coste}
            <small> / {mision.presupuesto} cr.</small>
          </strong>
        </div>
        <progress
          value={Math.min(coste, mision.presupuesto)}
          max={mision.presupuesto}
          aria-label="Presupuesto utilizado"
        />
      </div>
      <div className={estilos.indicador}>
        <div>
          <span>Potencia del equipo</span>
          <strong>
            {potencia}
            <small> / {mision.objetivo}</small>
          </strong>
        </div>
        <progress
          value={Math.min(potencia, mision.objetivo)}
          max={mision.objetivo}
          aria-label="Potencia requerida alcanzada"
        />
      </div>

      <ul className={estilos.comprobaciones} aria-label="Requisitos de la misión">
        {requisitos.map(requisito => (
          <li key={requisito.texto} className={requisito.cumplido ? estilos.cumplido : estilos.faltante}>
            <span aria-label={requisito.cumplido ? "Cumplido" : "Pendiente"}>{requisito.cumplido ? "✓" : "○"}</span>
            {requisito.texto}
          </li>
        ))}
      </ul>

      <div className={estilos.despliegue}>
        <span>{listo ? "Listo para el despliegue" : "Preparando el despliegue"}</span>
        {!listo && <p>Completa los requisitos para poder guardar el equipo y asignarlo a la misión.</p>}
      </div>
      {listo && token === "" && (
        <p role="status" className={estilos.aviso}>
          Inicia sesión para guardar el equipo: <Link href="/ingresar">Ingresar</Link>.
        </p>
      )}
      {listo && token !== "" && (
        <form
          onSubmit={evento => {
            evento.preventDefault();
            void guardar();
          }}
          noValidate
          className={estilos.guardar}
        >
          <label>
            Nombre del equipo
            <input
              value={nombre}
              onChange={evento => setNombre(evento.target.value)}
              aria-invalid={errorNombre ? true : undefined}
              aria-describedby={errorNombre ? "error-nombre-equipo" : undefined}
            />
          </label>
          {errorNombre && (
            <span id="error-nombre-equipo" role="alert" className={estilos.errorCampo}>
              {errorNombre}
            </span>
          )}
          <button type="submit" disabled={pendiente} className={estilos.primario}>
            {pendiente ? "Guardando…" : "Guardar y asignar a la misión"} <span aria-hidden="true">↗</span>
          </button>
          {error && <AvisoError error={error} siempreReintentar onReintentar={() => void guardar()} />}
        </form>
      )}
    </aside>
  );
}
