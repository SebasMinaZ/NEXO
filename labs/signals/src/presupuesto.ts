import { signal, computed } from "@preact/signals-core";

export function crearPresupuesto(limite: number) {
  // Cada llamada crea sus propios signals: dos presupuestos no comparten estado.
  const costes = signal<number[]>([]);
  // computed se recalcula solo cuando cambia costes; no hay que sincronizarlo a mano.
  const disponible = computed(() => limite - costes.value.reduce((suma, coste) => suma + coste, 0));

  // Se asigna un array nuevo en vez de usar push: así el array anterior no se muta y el signal notifica.
  const añadir = (coste: number) => {
    costes.value = [...costes.value, coste];
  };

  const retirar = (indice: number) => {
    // Un índice que no existe no cambia nada (y no notifica).
    if (!Number.isInteger(indice) || indice < 0 || indice >= costes.value.length) return;
    costes.value = costes.value.filter((_, posicion) => posicion !== indice);
  };

  return { costes, disponible, añadir, retirar };
}
