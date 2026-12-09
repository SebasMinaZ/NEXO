export function probarReducer(reducer: (estado: number[], accion: { tipo: string; id?: number }) => number[]): boolean {
  const casos = [
    // añadir, hasta cuatro
    { estado: [], accion: { tipo: "añadir", id: 1 }, esperado: [1] },
    { estado: [1, 2, 3], accion: { tipo: "añadir", id: 4 }, esperado: [1, 2, 3, 4] },
    // duplicados y quinto integrante
    { estado: [1, 2], accion: { tipo: "añadir", id: 1 }, esperado: [1, 2] },
    { estado: [1, 2, 3, 4], accion: { tipo: "añadir", id: 5 }, esperado: [1, 2, 3, 4] },
    // retirar y vaciar
    { estado: [1, 2, 3], accion: { tipo: "retirar", id: 2 }, esperado: [1, 3] },
    { estado: [1, 2, 3], accion: { tipo: "vaciar" }, esperado: [] },
  ];
  const iguales = (a: number[], b: number[]) => JSON.stringify(a) === JSON.stringify(b);

  try {
    return casos.every(({ estado, accion, esperado }) => {
      const copia = [...estado];
      const resultado = reducer(estado, accion);
      // El resultado debe ser el esperado y el array recibido no debe haber cambiado.
      return iguales(resultado, esperado) && iguales(estado, copia);
    });
  } catch {
    return false;
  }
}
