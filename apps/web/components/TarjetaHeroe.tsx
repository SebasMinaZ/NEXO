import type { Heroe } from "../../../packages/dominio/tipos";
import { EnlaceHeroe } from "./EnlaceHeroe";

type Props = {
  heroe: Heroe;
};

// Tarjeta de un héroe del catálogo. Recibe los datos por props; no hace peticiones.
export function TarjetaHeroe({ heroe }: Props) {
  return (
    <article>
      <h2>
        <EnlaceHeroe heroe={heroe} />
      </h2>
      <p>
        {heroe.rol} · {heroe.coste} créditos
      </p>
    </article>
  );
}
