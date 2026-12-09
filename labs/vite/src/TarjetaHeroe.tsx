import type { Heroe } from "@dominio/tipos";

// Paso 5: las estadísticas se recorren desde esta lista para no repetir el marcado.
const ESTADISTICAS = ["fuerza", "inteligencia", "velocidad"] as const;

export function TarjetaHeroe({ heroe, onReclutar }: { heroe: Heroe; onReclutar: (heroe: Heroe) => void }) {
  return (
    <article className="superficie">
      <h2>{heroe.nombre}</h2>
      <p>
        {heroe.rol} · {heroe.coste} créditos
      </p>
      <ul>
        {ESTADISTICAS.map(estadistica => (
          <li key={estadistica}>
            {estadistica}: {heroe[estadistica]}
          </li>
        ))}
      </ul>
      <button onClick={() => onReclutar(heroe)}>Reclutar</button>
    </article>
  );
}
