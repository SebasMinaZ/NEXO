import { describe, expect, test } from "vitest";
import { normalizarIds } from "@dominio/normalizarIds";

describe("normalizarIds", () => {
  test("conserva solo enteros positivos sin repetir", () => {
    expect(normalizarIds([2, "2", 0, -3, 1.5, true, 2, 9])).toEqual([2, 9]);
  });

  test("devuelve [] si el valor no es un array", () => {
    for (const valor of [null, undefined, "2", 5, {}, { length: 1 }]) {
      expect(normalizarIds(valor)).toEqual([]);
    }
  });

  test("no convierte textos ni booleanos", () => {
    expect(normalizarIds(["2", "abc", true, false])).toEqual([]);
  });

  test("descarta cero, negativos, decimales, NaN e Infinity", () => {
    expect(normalizarIds([0, -3, 1.5, NaN, Infinity, -Infinity])).toEqual([]);
  });

  test("conserva el orden de la primera aparición", () => {
    expect(normalizarIds([5, 3, 5, 1, 3])).toEqual([5, 3, 1]);
  });

  test("no muta la entrada", () => {
    const entrada: unknown[] = [2, "2", 2, 9];
    const copia = [...entrada];
    normalizarIds(entrada);
    expect(entrada).toEqual(copia);
  });

  test("la propuesta de IA map(Number).filter(Boolean) incumple el ejemplo", () => {
    const entrada: unknown[] = [2, "2", 0, -3, 1.5, true, 2, 9];
    expect(entrada.map(Number).filter(Boolean)).toEqual([2, 2, -3, 1.5, 1, 2, 9]);
  });
});
