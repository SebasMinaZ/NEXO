"use client";

import { useState } from "react";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe } from "../../../packages/dominio/tipos";
import { useFiltrosUrl } from "../hooks/useFiltrosUrl";
import estilos from "./ArsenalHeroes.module.css";
import { TarjetaHeroe } from "./TarjetaHeroe";

type Orden = "nombre" | "potencia" | "coste";
const esOrden = (valor: string): valor is Orden => valor === "nombre" || valor === "potencia" || valor === "coste";

type Props = {
  heroes: Heroe[];
  // IDs del equipo y créditos que quedan: sirven para marcar tarjetas y para el filtro de presupuesto.
  idsEquipo: number[];
  creditosRestantes: number;
  onAlternar: (heroe: Heroe) => void;
  onVer: (heroe: Heroe) => void;
};

const potenciaDe = (heroe: Heroe) => resumirEquipo([heroe]).potencia;

// Arsenal de héroes: búsqueda y especialidad (en la URL), orden y filtro de presupuesto (en memoria).
export function ArsenalHeroes({ heroes, idsEquipo, creditosRestantes, onAlternar, onVer }: Props) {
  const { nombre, rol, cambiar } = useFiltrosUrl();
  const [orden, setOrden] = useState<Orden>("nombre");
  const [soloPresupuesto, setSoloPresupuesto] = useState(false);
  const roles = [...new Set(heroes.map(heroe => heroe.rol))];

  const visibles = filtrarHeroes(heroes, nombre)
    .filter(heroe => rol === "" || heroe.rol === rol)
    .filter(heroe => !soloPresupuesto || idsEquipo.includes(heroe.id) || heroe.coste <= creditosRestantes)
    .sort((a, b) => {
      if (orden === "potencia") return potenciaDe(b) - potenciaDe(a);
      if (orden === "coste") return a.coste - b.coste;
      return a.nombre.localeCompare(b.nombre, "es");
    });

  return (
    <section id="arsenal" className={estilos.arsenal} aria-labelledby="titulo-arsenal" tabIndex={-1}>
      <div className={estilos.titulo}>
        <div>
          <p className="kicker">02 / El escuadrón</p>
          <h2 id="titulo-arsenal">Arsenal de héroes</h2>
        </div>
        <span role="status">
          {visibles.length} / {heroes.length} agentes
        </span>
      </div>
      <div className={estilos.filtros}>
        <label>
          Buscar agente
          <input
            type="search"
            placeholder="Buscar por nombre o poder…"
            value={nombre}
            onChange={evento => cambiar(evento.target.value, rol)}
          />
        </label>
        <label>
          Ordenar por
          <select
            value={orden}
            onChange={evento => {
              if (esOrden(evento.target.value)) setOrden(evento.target.value);
            }}
          >
            <option value="nombre">Nombre A–Z</option>
            <option value="potencia">Mayor potencia</option>
            <option value="coste">Menor coste</option>
          </select>
        </label>
      </div>
      <div className={estilos.barra}>
        <div className={estilos.roles} role="group" aria-label="Filtrar especialidad">
          {["", ...roles].map(opcion => (
            <button key={opcion} type="button" aria-pressed={rol === opcion} onClick={() => cambiar(nombre, opcion)}>
              {opcion === "" ? "Todos" : opcion}
            </button>
          ))}
        </div>
        <label className={estilos.presupuesto}>
          <input
            type="checkbox"
            checked={soloPresupuesto}
            onChange={evento => setSoloPresupuesto(evento.target.checked)}
          />
          Dentro del presupuesto
        </label>
      </div>
      {visibles.length === 0 ? (
        <p role="status">Ningún agente coincide con los filtros.</p>
      ) : (
        <ul className={estilos.heroes}>
          {visibles.map(heroe => (
            <li key={heroe.id}>
              <TarjetaHeroe
                heroe={heroe}
                seleccionada={idsEquipo.includes(heroe.id)}
                onReclutar={onAlternar}
                onVer={onVer}
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
