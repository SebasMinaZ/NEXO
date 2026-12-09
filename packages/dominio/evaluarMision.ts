import { resumirEquipo } from "./resumir";
import type { Heroe, Mision } from "./tipos";

export function evaluarMision(equipo: Heroe[], mision: Mision): string {
  const { potencia } = resumirEquipo(equipo);
  return `Potencia del equipo: ${potencia}. Objetivo de la misión: ${mision.objetivo}.`;
}
