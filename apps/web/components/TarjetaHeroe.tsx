import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";
import styles from "./TarjetaHeroe.module.css";

type Props = {
  heroe: Heroe;
};

// Tarjeta de un héroe del catálogo. Recibe los datos por props; no hace peticiones.
export function TarjetaHeroe({ heroe }: Props) {
  return (
    <article className={styles.tarjeta}>
      <div className={styles.cuerpo}>
        <h2 className={styles.nombre}>
          <EnlaceHeroe heroe={heroe} />
        </h2>
        <p className={styles.rol}>
          {heroe.rol} · {heroe.coste} créditos
        </p>
      </div>
    </article>
  );
}
