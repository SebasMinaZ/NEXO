"use client";

import { useState } from "react";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { Pendiente } from "./Pendiente";

// Búsqueda por nombre y filtro por rol. Es un componente cliente porque usa estado.
export function FiltrosCatalogo({ heroes }: { heroes: Heroe[] }) {
  const [nombre, setNombre] = useState("");
  const [rol, setRol] = useState("");
  const roles = [...new Set(heroes.map(heroe => heroe.rol))];
  const visibles = filtrarHeroes(heroes, nombre).filter(heroe => rol === "" || heroe.rol === rol);

  return (
    <>
      <label>
        Buscar en esta página <input type="search" value={nombre} onChange={evento => setNombre(evento.target.value)} />
      </label>{" "}
      <label>
        Filtrar por rol{" "}
        <select value={rol} onChange={evento => setRol(evento.target.value)}>
          <option value="">Todos</option>
          {roles.map(opcion => (
            <option key={opcion} value={opcion}>
              {opcion}
            </option>
          ))}
        </select>
      </label>
      <p role="status">
        {visibles.length === 0 ? "Sin héroes" : `${visibles.length} ${visibles.length === 1 ? "héroe" : "héroes"}`}
      </p>
      <ul>
        {visibles.map(heroe => (
          <li key={heroe.id}>
            <TarjetaHeroe heroe={heroe} />
          </li>
        ))}
      </ul>
      <Pendiente pasos={[11]} titulo="Filtros en la URL">
        Escribe nombre y rol en la URL con serializarFiltros y léelos con useSearchParams.
      </Pendiente>
    </>
  );
}
