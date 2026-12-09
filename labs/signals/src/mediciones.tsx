import { Profiler, useSyncExternalStore, type ReactNode } from "react";

// Mide cuántas veces se actualiza (vuelve a renderizar) cada parte con <Profiler>.
// Se cuentan las actualizaciones, no el montaje inicial. StrictMode no las duplica porque Profiler cuenta commits.
const conteos = new Map<string, number>();
const oyentes = new Set<() => void>();
let version = 0;

function avisar() {
  version += 1;
  oyentes.forEach(oyente => oyente());
}

export function reiniciarConteos() {
  conteos.clear();
  avisar();
}

export function Medido({ id, children }: { id: string; children: ReactNode }) {
  return (
    <Profiler
      id={id}
      onRender={(_id, fase) => {
        if (fase === "mount") return;
        conteos.set(id, (conteos.get(id) ?? 0) + 1);
        avisar();
      }}
    >
      {children}
    </Profiler>
  );
}

const suscribirse = (oyente: () => void) => {
  oyentes.add(oyente);
  return () => {
    oyentes.delete(oyente);
  };
};

export function TablaConteos({ partes }: { partes: string[] }) {
  useSyncExternalStore(suscribirse, () => version);
  return (
    <table>
      <caption>Actualizaciones de render por componente</caption>
      <thead>
        <tr>
          <th scope="col">Componente</th>
          <th scope="col">Signals</th>
          <th scope="col">Context</th>
        </tr>
      </thead>
      <tbody>
        {partes.map(parte => (
          <tr key={parte}>
            <th scope="row">{parte}</th>
            <td>{conteos.get(`signals/${parte}`) ?? 0}</td>
            <td>{conteos.get(`context/${parte}`) ?? 0}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
