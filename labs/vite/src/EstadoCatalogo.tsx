import React from "react";
export type Props = {
  estado: "cargando" | "error" | "listo";
  heroes: { id: number; nombre: string }[];
  error?: string;
  onReintentar: () => void;
  onSeleccionar: (id: number) => void;
};
export function EstadoCatalogo(props: Props) {
  if (props.estado === "cargando") return <p role="status">Buscando héroes…</p>;
  if (props.estado === "error")
    return (
      <div role="alert">
        <p>{props.error}</p>
        <button onClick={props.onReintentar}>Reintentar</button>
      </div>
    );
  if (props.heroes.length === 0) return <p role="status">Sin héroes</p>;
  return (
    <ul>
      {props.heroes.map(heroe => (
        <li key={heroe.id}>
          <button onClick={() => props.onSeleccionar(heroe.id)}>{heroe.nombre}</button>
        </li>
      ))}
    </ul>
  );
}
