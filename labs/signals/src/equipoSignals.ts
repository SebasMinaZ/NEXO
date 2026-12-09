import { batch, computed, signal } from "@preact/signals-core";
import { MAXIMO, potenciaDe, type Heroe } from "./heroes";
import { crearPresupuesto } from "./presupuesto";

// Equipo con signals: el estado vive fuera de React.
// - presupuesto.disponible es un computed de los costes.
// - potencia es un computed de los integrantes.
// Ningún useEffect sincroniza nada: al cambiar los signals, lo derivado se recalcula solo.
export function crearEquipoSignals(limite: number) {
  const presupuesto = crearPresupuesto(limite);
  const integrantes = signal<Heroe[]>([]);
  const potencia = computed(() => potenciaDe(integrantes.value));

  // batch agrupa los dos cambios para que los componentes se enteren una sola vez.
  const reclutar = (heroe: Heroe) => {
    if (integrantes.value.length >= MAXIMO || integrantes.value.some(actual => actual.id === heroe.id)) return;
    batch(() => {
      presupuesto.añadir(heroe.coste);
      integrantes.value = [...integrantes.value, heroe];
    });
  };

  const retirar = (indice: number) => {
    batch(() => {
      presupuesto.retirar(indice);
      integrantes.value = integrantes.value.filter((_, posicion) => posicion !== indice);
    });
  };

  const vaciar = () => {
    batch(() => {
      while (integrantes.value.length > 0) retirar(0);
    });
  };

  return { presupuesto, integrantes, potencia, reclutar, retirar, vaciar };
}

export const equipoSignals = crearEquipoSignals(100);
