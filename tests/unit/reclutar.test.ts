import { expect, test } from "vitest";
import { reclutar } from "@dominio/reclutar";
import type { Heroe } from "@dominio/tipos";

const crearHeroe = (id: number): Heroe => ({
  id,
  nombre: `Héroe ${id}`,
  rol: "Soporte",
  coste: 10,
  fuerza: 1,
  inteligencia: 1,
  velocidad: 1,
});

test("reclutar devuelve un equipo nuevo sin mutar el recibido", () => {
  const equipo = [crearHeroe(1)];
  // Con el array congelado, un push o un splice lanzaría un TypeError.
  Object.freeze(equipo);

  const nuevo = reclutar(equipo, crearHeroe(2));

  expect(equipo.map(heroe => heroe.id)).toEqual([1]);
  expect(nuevo.map(heroe => heroe.id)).toEqual([1, 2]);
  expect(nuevo).not.toBe(equipo);
});
