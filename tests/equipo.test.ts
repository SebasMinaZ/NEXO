import { expect, test } from "vitest";
import { equipoReducer } from "@dominio/equipoReducer";
import type { Accion } from "@dominio/equipoReducer";
import { probarReducer } from "./equipo.contrato";

const casos: { regla: string; estado: number[]; accion: Accion; esperado: number[] }[] = [
  { regla: "añade un héroe", estado: [], accion: { tipo: "añadir", id: 1 }, esperado: [1] },
  { regla: "admite el cuarto", estado: [1, 2, 3], accion: { tipo: "añadir", id: 4 }, esperado: [1, 2, 3, 4] },
  { regla: "rechaza un duplicado", estado: [1, 2], accion: { tipo: "añadir", id: 1 }, esperado: [1, 2] },
  { regla: "rechaza un quinto", estado: [1, 2, 3, 4], accion: { tipo: "añadir", id: 5 }, esperado: [1, 2, 3, 4] },
  { regla: "retira el indicado", estado: [1, 2, 3], accion: { tipo: "retirar", id: 2 }, esperado: [1, 3] },
  { regla: "vacía el equipo", estado: [1, 2, 3], accion: { tipo: "vaciar" }, esperado: [] },
];

test.each(casos)("equipoReducer $regla sin mutar el original", ({ estado, accion, esperado }) => {
  const copia = [...estado];

  expect(equipoReducer(estado, accion)).toEqual(esperado);
  expect(estado).toEqual(copia);
});

test("probarReducer detecta un reducer que añade repetidos", () => {
  const conRepetidos = (estado: number[], accion: { tipo: string; id?: number }) =>
    accion.id ? [...estado, accion.id] : estado;

  expect(probarReducer(conRepetidos)).toBe(false);
});
