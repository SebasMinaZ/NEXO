export type Evidencia = {
  paso: number;
  ruta: string;
  simbolo: string;
  prueba: string;
};

export function revisarEntrega(evidencias: Evidencia[]): { lista: boolean; faltantes: number[] } {
  const porPaso = new Map<number, Evidencia[]>();

  // Agrupa las evidencias válidas por cada paso del reto.
  for (const evidencia of evidencias) {
    if (!evidencia || !Number.isInteger(evidencia.paso) || evidencia.paso < 1 || evidencia.paso > 29) {
      continue;
    }

    const grupo = porPaso.get(evidencia.paso) ?? [];
    grupo.push(evidencia);
    porPaso.set(evidencia.paso, grupo);
  }

  // Un paso solo cuenta si tiene exactamente una evidencia con datos completos.
  const faltantes: number[] = [];
  for (let paso = 1; paso <= 29; paso += 1) {
    const grupo = porPaso.get(paso) ?? [];
    const evidencia = grupo[0];
    const completa =
      grupo.length === 1 &&
      evidencia !== undefined &&
      typeof evidencia.ruta === "string" &&
      evidencia.ruta.trim().length > 0 &&
      typeof evidencia.simbolo === "string" &&
      evidencia.simbolo.trim().length > 0 &&
      typeof evidencia.prueba === "string" &&
      evidencia.prueba.trim().length > 0;

    if (!completa) faltantes.push(paso);
  }

  return { lista: faltantes.length === 0, faltantes };
}
