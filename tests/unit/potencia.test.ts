import { afterEach, expect, test, vi } from "vitest";
import wabtIniciar from "wabt";
import codigoWat from "../../wasm/potencia.wat?raw";
import { cargarMediaWasm, mediaJS, potenciaEquipo } from "@dominio/potencia";
import { resumirEquipo } from "@dominio/resumir";
import type { Heroe } from "@dominio/tipos";

// Se compila wasm/potencia.wat en la prueba: así se verifica el archivo fuente, no una copia.
const wabt = await wabtIniciar();
const binario = new Uint8Array(wabt.parseWat("potencia.wat", codigoWat).toBinary({}).buffer);
const crearHeroe = (id: number, fuerza: number, inteligencia: number, velocidad: number): Heroe => ({
  id,
  nombre: `Héroe ${id}`,
  rol: "Soporte",
  coste: 10,
  fuerza,
  inteligencia,
  velocidad,
});

afterEach(() => vi.unstubAllGlobals());

// instantiateStreaming exige una Response con el tipo application/wasm: se simula la petición con el binario real.
const simularRespuesta = () =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(binario, { headers: { "Content-Type": "application/wasm" } })),
  );

test("la media de WASM da lo mismo que la de JavaScript (paridad)", async () => {
  simularRespuesta();
  const mediaWasm = await cargarMediaWasm("/potencia.wasm");
  expect(mediaWasm(60, 61, 61)).toBeCloseTo(60.666666, 5);
  expect(mediaWasm(0, 0, 0)).toBe(0);
  for (let i = 0; i < 500; i++) {
    const [a, b, c] = [Math.random() * 100, Math.random() * 100, Math.random() * 100];
    expect(mediaWasm(a, b, c)).toBe(mediaJS(a, b, c));
  }
});

test("la potencia del equipo es igual con WASM, con JavaScript y con resumirEquipo", async () => {
  simularRespuesta();
  const mediaWasm = await cargarMediaWasm("/potencia.wasm");
  const equipo = [crearHeroe(1, 97, 68, 56), crearHeroe(2, 84, 51, 97), crearHeroe(3, 55, 85, 75)];
  expect(potenciaEquipo(equipo, mediaWasm)).toBe(potenciaEquipo(equipo, mediaJS));
  expect(potenciaEquipo(equipo, mediaJS)).toBe(resumirEquipo(equipo).potencia);
});

test("redondea una sola vez, después de sumar las medias", () => {
  // Medias 1.333… y 1.333…: suman 2.666… y dan 3. Redondear cada media daría 1 + 1 = 2.
  const equipo = [crearHeroe(1, 1, 1, 2), crearHeroe(2, 1, 1, 2)];
  expect(potenciaEquipo(equipo, mediaJS)).toBe(3);
});

test("un equipo vacío tiene potencia 0", () => {
  expect(potenciaEquipo([], mediaJS)).toBe(0);
});

test("la carga falla si la red falla, si no es un WASM válido o si falta la exportación", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Promise.reject(new TypeError("Failed to fetch"))),
  );
  await expect(cargarMediaWasm("/potencia.wasm")).rejects.toThrow();

  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("no es wasm", { headers: { "Content-Type": "application/wasm" } })),
  );
  await expect(cargarMediaWasm("/potencia.wasm")).rejects.toThrow();

  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(binario, { status: 404, headers: { "Content-Type": "application/wasm" } })),
  );
  await expect(cargarMediaWasm("/potencia.wasm")).rejects.toThrow();
});
