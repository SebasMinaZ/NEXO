export function crearCacheCatalogo<T>(cargar: () => Promise<T>): { obtener: () => Promise<T>; invalidar: () => void } {
  // Se guarda la promesa, no el valor: dos lecturas simultáneas comparten la misma carga.
  let vigente: Promise<T> | null = null;

  const obtener = (): Promise<T> => {
    if (vigente) return vigente;
    let promesa: Promise<T>;
    try {
      promesa = cargar();
    } catch (error: unknown) {
      // Si cargar falla de forma síncrona, no se guarda nada y la siguiente llamada reintenta.
      return Promise.reject(error);
    }
    vigente = promesa;
    // Un fallo no queda almacenado, pero solo se borra si sigue siendo la promesa vigente:
    // si se invalidó mientras tanto, una promesa antigua no debe borrar la nueva.
    promesa.catch(() => {
      if (vigente === promesa) vigente = null;
    });
    return promesa;
  };

  // Descarta la promesa actual. Si había una carga pendiente, su resultado ya no es el vigente
  // y no puede sobrescribir lo que se guarde después.
  const invalidar = (): void => {
    vigente = null;
  };

  return { obtener, invalidar };
}
