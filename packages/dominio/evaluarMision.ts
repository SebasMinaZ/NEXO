import { resumirEquipo } from "./resumir";
import type { Heroe, Mision } from "./tipos";

// Devuelve lo que le falta al equipo para la misión; una lista vacía significa que cumple todo.
export function evaluarMision(equipo: Heroe[], mision: Mision): string[] {
  const { coste, potencia, roles } = resumirEquipo(equipo);
  const rolesFaltantes = mision.rolesRequeridos.filter(rol => !roles.includes(rol));
  const problemas: string[] = [];
  if (coste > mision.presupuesto) problemas.push(`El coste (${coste}) supera el presupuesto (${mision.presupuesto}).`);
  if (potencia < mision.objetivo) problemas.push(`La potencia (${potencia}) no llega al objetivo (${mision.objetivo}).`);
  if (rolesFaltantes.length > 0) problemas.push(`Faltan roles: ${rolesFaltantes.join(", ")}.`);
  return problemas;
}
