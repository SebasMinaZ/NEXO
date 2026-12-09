"use client";

import Link from "next/link";
import { useState } from "react";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useEquipo } from "../context/equipo";
import { RIESGO_POR_DEFECTO, type MisionCampana } from "../lib/misiones";
import { ArsenalHeroes } from "./ArsenalHeroes";
import { Briefing } from "./Briefing";
import { EscenarioEquipo } from "./EscenarioEquipo";
import { ExpedienteHeroe } from "./ExpedienteHeroe";
import estilos from "./Formacion.module.css";
import { PlanificadorMision } from "./PlanificadorMision";

type Props = {
  mision: MisionCampana;
  heroes: Heroe[];
};

// Vista de formación: escenario con los cuatro puestos, arsenal de héroes y planificador de la misión.
// El estado del equipo (solo IDs) vive en el Context; aquí se convierte en héroes con el catálogo.
export function Formacion({ mision, heroes }: Props) {
  const { ids, despachar } = useEquipo();
  const [heroeAbierto, setHeroeAbierto] = useState<Heroe | null>(null);
  const [briefingAbierto, setBriefingAbierto] = useState<MisionCampana | null>(null);

  const equipo = ids.flatMap(id => heroes.filter(heroe => heroe.id === id));
  const { coste } = resumirEquipo(equipo);

  const alternar = (heroe: Heroe) => despachar({ tipo: ids.includes(heroe.id) ? "retirar" : "añadir", id: heroe.id });

  return (
    <>
      <header className={estilos.cabecera}>
        <Link href="/">← Volver a la campaña</Link>
        <div>
          <div>
            <p className="kicker">Preparación del escuadrón</p>
            <h1>{mision.nombre}</h1>
          </div>
          <button type="button" className={estilos.briefing} onClick={() => setBriefingAbierto(mision)}>
            Objetivo y condiciones ↗
          </button>
        </div>
        <p>Recluta tus unidades. Equilibra los roles. Prepara la operación.</p>
      </header>
      <EscenarioEquipo equipo={equipo} riesgo={mision.riesgo ?? RIESGO_POR_DEFECTO} onVer={setHeroeAbierto} />
      <div className={estilos.operaciones}>
        <ArsenalHeroes
          heroes={heroes}
          idsEquipo={ids}
          creditosRestantes={mision.presupuesto - coste}
          onAlternar={alternar}
          onVer={setHeroeAbierto}
        />
        <PlanificadorMision
          mision={mision}
          equipo={equipo}
          onRetirar={alternar}
          onVaciar={() => despachar({ tipo: "vaciar" })}
          onVerRequisitos={() => setBriefingAbierto(mision)}
        />
      </div>
      <ExpedienteHeroe
        heroe={heroeAbierto}
        enEquipo={heroeAbierto !== null && ids.includes(heroeAbierto.id)}
        onAlternar={alternar}
        onCerrar={() => setHeroeAbierto(null)}
      />
      <Briefing
        key={briefingAbierto?.id ?? "cerrado"}
        mision={briefingAbierto}
        onCerrar={() => setBriefingAbierto(null)}
      />
    </>
  );
}
