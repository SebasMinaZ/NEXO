import type { Heroe } from "../../../packages/dominio/tipos";
import { ArteHeroe } from "./ArteHeroe";
import { EnlaceHeroe } from "./EnlaceHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
  onReclutar?: (heroe: Heroe) => void;
  // Si llega, el nombre y la imagen abren el expediente en lugar de enlazar a la página del héroe.
  onVer?: (heroe: Heroe) => void;
};

const ESTADISTICAS = [
  ["Fuerza", "fuerza"],
  ["Intelecto", "inteligencia"],
  ["Velocidad", "velocidad"],
] as const;

// Tarjeta de un héroe del catálogo. Recibe los datos por props; no hace peticiones.
// `seleccionada` solo cambia el estilo; el botón Reclutar aparece solo si llega `onReclutar`.
export function TarjetaHeroe({ heroe, seleccionada = false, onReclutar, onVer }: Props) {
  return (
    <article className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}>
      <div className={styles.visual}>
        <ArteHeroe heroe={heroe} lamina="cuerpo" className={styles.arte} />
        <span className={styles.rolInsignia}>{heroe.rol}</span>
        {onVer && (
          <button
            type="button"
            className={styles.verExpediente}
            aria-label={`Ver expediente de ${heroe.nombre}`}
            onClick={() => onVer(heroe)}
          >
            {seleccionada ? "En tu equipo" : "Ver expediente ↗"}
          </button>
        )}
      </div>
      <div className={styles.cuerpo}>
        <div className={styles.identidad}>
          <div>
            {heroe.poder && <small>{heroe.poder}</small>}
            <h2 className={styles.nombre}>
              {onVer ? (
                <button type="button" onClick={() => onVer(heroe)}>
                  {heroe.nombre}
                </button>
              ) : (
                <EnlaceHeroe heroe={heroe} />
              )}
            </h2>
          </div>
          <span className={styles.precio}>
            <b>{heroe.coste}</b>créditos
          </span>
        </div>
        <div className={styles.estadisticas}>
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
        {onReclutar && (
          <button
            type="button"
            className={styles.reclutar}
            aria-pressed={seleccionada}
            onClick={() => onReclutar(heroe)}
          >
            {seleccionada ? "✓ En equipo · retirar" : "+ Reclutar agente"}
          </button>
        )}
      </div>
    </article>
  );
}
