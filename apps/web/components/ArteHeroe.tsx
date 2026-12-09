import type { CSSProperties } from "react";
import type { Heroe } from "../../../packages/dominio/tipos";
import estilos from "./ArteHeroe.module.css";

// Los estilos con variables CSS (--col, --fila…) no están en CSSProperties: este tipo las permite sin conversiones.
type EstiloArte = CSSProperties & { [variable: `--${string}`]: string | number };

type Props = {
  heroe: Heroe;
  // "cuerpo" recorta la lámina de cuerpos completos; "retrato", la de retratos. Las dos son cuadrículas de sprites.
  lamina: "cuerpo" | "retrato";
  className?: string;
};

// Muestra un héroe recortando su celda (columna, fila) de la lámina con CSS.
export function ArteHeroe({ heroe, lamina, className = "" }: Props) {
  const arte = heroe.arte;
  const url = lamina === "cuerpo" ? arte?.cuerpoCompleto : arte?.retrato;
  if (!arte || !url) return <div className={`${estilos.vacio} ${className}`} role="img" aria-label={heroe.nombre} />;
  const estilo: EstiloArte = {
    backgroundImage: `url("${url}")`,
    "--col": arte.columna,
    "--fila": arte.fila,
    "--columnas": arte.columnas,
    "--filas": arte.filas,
  };
  return (
    <div
      className={`${estilos.arte} ${className}`}
      style={estilo}
      role="img"
      aria-label={lamina === "cuerpo" ? `${heroe.nombre}, cuerpo completo` : `Retrato de ${heroe.nombre}`}
    />
  );
}
