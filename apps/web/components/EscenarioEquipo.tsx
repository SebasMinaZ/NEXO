import Image from "next/image";
import type { Heroe } from "../../../packages/dominio/tipos";
import { IMAGEN_MISIONES } from "../lib/imagenes";
import { ArteHeroe } from "./ArteHeroe";
import estilos from "./EscenarioEquipo.module.css";

type Props = {
  equipo: Heroe[];
  riesgo?: string;
  onVer: (heroe: Heroe) => void;
};

const PLAZAS = [1, 2, 3, 4];

// Escenario del cuartel: cuatro puestos; cada uno muestra a su héroe o invita a reclutar.
export function EscenarioEquipo({ equipo, riesgo, onVer }: Props) {
  return (
    <section className={estilos.escenario} aria-label="Formación del escuadrón">
      <Image src={IMAGEN_MISIONES} alt="" fill sizes="100vw" className={estilos.fondo} priority />
      <div className={estilos.leyenda}>
        <span>Cuartel de operaciones</span>
        <span role="status">
          {equipo.length}/4 unidades{riesgo ? ` · ${riesgo}` : ""}
        </span>
      </div>
      <ul className={estilos.unidades}>
        {PLAZAS.map(plaza => {
          const heroe = equipo[plaza - 1];
          return (
            <li key={plaza} className={estilos.puesto}>
              <div className={estilos.plataforma} aria-hidden="true" />
              {heroe ? (
                <button type="button" className={estilos.unidad} onClick={() => onVer(heroe)}>
                  <ArteHeroe heroe={heroe} lamina="cuerpo" className={estilos.cuerpo} />
                  <span className={estilos.nombre}>
                    {heroe.nombre}
                    <small>{heroe.rol}</small>
                  </span>
                </button>
              ) : (
                <a className={estilos.vacia} href="#arsenal">
                  <span aria-hidden="true">+</span>
                  <strong>Reclutar unidad</strong>
                  <small>Plaza {plaza}</small>
                </a>
              )}
            </li>
          );
        })}
      </ul>
      <p className={estilos.instruccion}>
        {equipo.length === 0
          ? "Tu escuadrón comienza aquí. Recluta héroes en el arsenal inferior."
          : "Selecciona un héroe para consultar su expediente."}
      </p>
    </section>
  );
}
