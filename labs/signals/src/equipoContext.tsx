import { createContext, useContext, useReducer, type ReactNode } from "react";
import { LIMITE, MAXIMO, potenciaDe, type Heroe } from "./heroes";

// Misma lógica con el enfoque de React: useReducer + Context, como el equipo del proyecto.
// El saldo y la potencia se calculan al renderizar (derivados, sin useEffect).
type Accion = { tipo: "reclutar"; heroe: Heroe } | { tipo: "retirar"; indice: number } | { tipo: "vaciar" };

function reductor(estado: Heroe[], accion: Accion): Heroe[] {
  switch (accion.tipo) {
    case "reclutar":
      if (estado.length >= MAXIMO || estado.some(actual => actual.id === accion.heroe.id)) return estado;
      return [...estado, accion.heroe];
    case "retirar":
      return estado.filter((_, posicion) => posicion !== accion.indice);
    case "vaciar":
      return [];
  }
}

type Valor = {
  integrantes: Heroe[];
  disponible: number;
  potencia: number;
  reclutar: (heroe: Heroe) => void;
  retirar: (indice: number) => void;
  vaciar: () => void;
};

const EquipoContext = createContext<Valor | null>(null);

export function EquipoContextProveedor({ children }: { children: ReactNode }) {
  const [integrantes, despachar] = useReducer(reductor, []);
  const valor: Valor = {
    integrantes,
    disponible: LIMITE - integrantes.reduce((suma, heroe) => suma + heroe.coste, 0),
    potencia: potenciaDe(integrantes),
    reclutar: heroe => despachar({ tipo: "reclutar", heroe }),
    retirar: indice => despachar({ tipo: "retirar", indice }),
    vaciar: () => despachar({ tipo: "vaciar" }),
  };
  return <EquipoContext.Provider value={valor}>{children}</EquipoContext.Provider>;
}

export function useEquipoContext() {
  const valor = useContext(EquipoContext);
  if (!valor) throw new Error("useEquipoContext se usa dentro de <EquipoContextProveedor>.");
  return valor;
}
