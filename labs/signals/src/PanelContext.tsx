import { EquipoContextProveedor, useEquipoContext } from "./equipoContext";
import { esperar, heroes, SECUENCIA } from "./heroes";
import { Medido } from "./mediciones";

// Cada componente que usa useEquipoContext() se vuelve a renderizar con CUALQUIER cambio del valor del Context,
// aunque no lea lo que cambió.

function Catalogo() {
  const { reclutar } = useEquipoContext();
  return (
    <ul>
      {heroes.map(heroe => (
        <li key={heroe.id}>
          {heroe.nombre} · coste {heroe.coste}{" "}
          <button type="button" onClick={() => reclutar(heroe)}>
            Reclutar {heroe.nombre}
          </button>
        </li>
      ))}
    </ul>
  );
}

function Disponible() {
  const { disponible } = useEquipoContext();
  return <p role="status">Disponible: {disponible}</p>;
}

function Potencia() {
  const { potencia } = useEquipoContext();
  return <p>Potencia: {potencia}</p>;
}

function Integrantes() {
  const { integrantes, retirar } = useEquipoContext();
  if (integrantes.length === 0) return <p>Aún no has reclutado a nadie.</p>;
  return (
    <ul>
      {integrantes.map((heroe, indice) => (
        <li key={heroe.id}>
          {heroe.nombre}{" "}
          <button type="button" onClick={() => retirar(indice)}>
            Retirar {heroe.nombre}
          </button>
        </li>
      ))}
    </ul>
  );
}

// Está dentro del proveedor, pero no se mide: solo lanza la secuencia.
function Secuencia() {
  const { reclutar, retirar, vaciar } = useEquipoContext();
  const ejecutar = async () => {
    vaciar();
    for (const paso of SECUENCIA) {
      if (paso.tipo === "reclutar") reclutar(paso.heroe);
      else retirar(paso.indice);
      await esperar();
    }
  };
  return (
    <button type="button" onClick={() => void ejecutar()}>
      Ejecutar secuencia (Context)
    </button>
  );
}

export function PanelContext() {
  return (
    <EquipoContextProveedor>
      <section aria-label="Con Context">
        <h2>Con Context + useReducer</h2>
        <Medido id="context/Catálogo">
          <Catalogo />
        </Medido>
        <Medido id="context/Disponible">
          <Disponible />
        </Medido>
        <Medido id="context/Potencia">
          <Potencia />
        </Medido>
        <Medido id="context/Integrantes">
          <Integrantes />
        </Medido>
        <Secuencia />
      </section>
    </EquipoContextProveedor>
  );
}
