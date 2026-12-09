import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = {
  heroe: Heroe;
  seleccionada?: boolean;
  onReclutar?: (heroe: Heroe) => void;
};

// Tarjeta de un héroe del catálogo. Recibe los datos por props; no hace peticiones.
// `seleccionada` solo cambia el estilo; el botón Reclutar aparece solo si llega `onReclutar`.
export function TarjetaHeroe({ heroe, seleccionada = false, onReclutar }: Props) {
  return (
    <article className={`${styles.tarjeta} ${seleccionada ? styles.seleccionada : ""}`}>
      <div className={styles.cuerpo}>
        <h2 className={styles.nombre}>
          <EnlaceHeroe heroe={heroe} />
        </h2>
        <p className={styles.rol}>
          {heroe.rol} · {heroe.coste} créditos
        </p>
        {onReclutar && (
          <button type="button" className="boton-primario" onClick={() => onReclutar(heroe)}>
            Reclutar
          </button>
        )}
      </div>
    </article>
  );
}
