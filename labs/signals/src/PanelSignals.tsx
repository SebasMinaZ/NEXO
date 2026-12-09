import { useSignals } from "@preact/signals-react/runtime";
import { equipoSignals as equipo } from "./equipoSignals";
import { esperar, heroes, SECUENCIA } from "./heroes";
import { Medido } from "./mediciones";

// useSignals() hace que el componente se vuelva a renderizar solo cuando cambia un signal que lee con .value.

function Catalogo() {
  // No lee ningún signal: solo llama a las acciones. Por eso no se vuelve a renderizar.
  return (
    <ul>
      {heroes.map(heroe => (
        <li key={heroe.id}>
          {heroe.nombre} · coste {heroe.coste}{" "}
          <button type="button" onClick={() => equipo.reclutar(heroe)}>
            Reclutar {heroe.nombre}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Disponible() {
  useSignals();
  const disponible = equipo.presupuesto.disponible.value;
  return <p role="status">Disponible: {disponible}</p>;
}

function Potencia() {
  useSignals();
  return <p>Potencia: {equipo.potencia.value}</p>;
}

function Integrantes() {
  useSignals();
  const integrantes = equipo.integrantes.value;
  if (integrantes.length === 0) return <p>Aún no has reclutado a nadie.</p>;
  return (
    <ul>
      {integrantes.map((heroe, indice) => (
        <li key={heroe.id}>
          {heroe.nombre}{" "}
          <button type="button" onClick={() => equipo.retirar(indice)}>
            Retirar {heroe.nombre}
          </button>
        </li>
      ))}
    </ul>
  );
}

async function ejecutarSecuencia() {
  equipo.vaciar();
  for (const paso of SECUENCIA) {
    if (paso.tipo === "reclutar") equipo.reclutar(paso.heroe);
    else equipo.retirar(paso.indice);
    await esperar();
  }
}

export function PanelSignals() {
  return (
    <section aria-label="Con signals">
      <h2>Con signals</h2>
      <Medido id="signals/Catálogo">
        <Catalogo />
      </Medido>
      <Medido id="signals/Disponible">
        <Disponible />
      </Medido>
      <Medido id="signals/Potencia">
        <Potencia />
      </Medido>
      <Medido id="signals/Integrantes">
        <Integrantes />
      </Medido>
      <button type="button" onClick={() => void ejecutarSecuencia()}>
        Ejecutar secuencia (signals)
      </button>
    </section>
  );
}
