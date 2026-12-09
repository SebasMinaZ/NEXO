"use client";

import Link from "next/link";
import { useEquipo } from "../context/equipo";
import { Pendiente } from "./Pendiente";

type Props = {
  misionId: number;
};

// Panel lateral de la formación: el equipo actual, sus cifras y el botón para guardar.
export function PanelEquipo({ misionId }: Props) {
  const { ids } = useEquipo();
  return (
    <aside className="panel-equipo" aria-label="Tu equipo">
      <p className="kicker">
        Misión {misionId} · {ids.length} de 4 héroes
      </p>
      <Pendiente pasos={[10, 6]} titulo="Puestos del escuadrón">
        Muestra los cuatro puestos con los héroes de ids y un botón para retirar cada uno. El reducer del paso 10 impide
        repetidos y un quinto integrante.
      </Pendiente>
      <Pendiente pasos={[5, 20]} titulo="Presupuesto, potencia y requisitos">
        Calcula coste, potencia y roles con resumirEquipo (paso 5) y compáralos con la misión. El nombre del equipo y
        los integrantes se validan con el formulario del paso 20.
      </Pendiente>
      <p>
        Para guardar y gestionar equipos ve a <Link href="/equipos">Mis equipos</Link>.
      </p>
      <Pendiente pasos={[20, 21, 22]} titulo="Guardar y asignar">
        Cuando el equipo se arme aquí con el catálogo, guárdalo con crearEquipo (paso 20), valida la respuesta con
        interpretarEquipo (paso 21) y asígnalo a la misión con asignarEquipo por GraphQL (paso 22) o con
        crearAsignacion.
      </Pendiente>
    </aside>
  );
}
