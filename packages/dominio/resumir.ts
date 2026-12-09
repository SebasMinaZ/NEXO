import type { Heroe } from "./tipos";

export function resumirEquipo(equipo: Heroe[]) {
  const coste = equipo.reduce((total, heroe) => total + heroe.coste, 0);
  const estadisticas = equipo.reduce((total, heroe) => total + heroe.fuerza + heroe.inteligencia + heroe.velocidad, 0);
  const potencia = Math.round(estadisticas / 3);
  const roles = [...new Set(equipo.map(heroe => heroe.rol))];
  return { coste, potencia, roles };
}
