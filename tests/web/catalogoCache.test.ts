import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { invalidarCatalogo, obtenerHeroes } from "../../apps/web/lib/catalogo";

const pagina = (id: number) => ({ count: 1, next: null, previous: null, results: [{ id }] });

// Cada petición a la API pasa por este fetch simulado: cuenta cuántas veces se pide de verdad.
const simularApi = (estado = 200) =>
  vi.fn(async () => {
    await new Promise(resolver => setTimeout(resolver, 10));
    return new Response(JSON.stringify(estado === 200 ? pagina(1) : { error: { mensaje: "Fallo" } }), {
      status: estado,
    });
  });

beforeEach(() => invalidarCatalogo());
afterEach(() => vi.unstubAllGlobals());

test("dos llamadas simultáneas a obtenerHeroes(1) hacen una sola petición", async () => {
  const peticion = simularApi();
  vi.stubGlobal("fetch", peticion);
  const [a, b] = await Promise.all([obtenerHeroes(1), obtenerHeroes(1)]);
  expect(peticion).toHaveBeenCalledTimes(1);
  expect(a).toBe(b);
  await obtenerHeroes(1);
  expect(peticion).toHaveBeenCalledTimes(1);
});

test("tras invalidarCatalogo() la siguiente lectura vuelve a pedir", async () => {
  const peticion = simularApi();
  vi.stubGlobal("fetch", peticion);
  await obtenerHeroes(1);
  invalidarCatalogo();
  await obtenerHeroes(1);
  expect(peticion).toHaveBeenCalledTimes(2);
});

test("cada página tiene su propia caché", async () => {
  const peticion = simularApi();
  vi.stubGlobal("fetch", peticion);
  await Promise.all([obtenerHeroes(1), obtenerHeroes(2), obtenerHeroes(1)]);
  expect(peticion).toHaveBeenCalledTimes(2);
});

test("un fallo no se guarda: la siguiente lectura reintenta", async () => {
  vi.stubGlobal("fetch", simularApi(500));
  await expect(obtenerHeroes(1)).rejects.toThrow("Fallo");
  const recuperada = simularApi();
  vi.stubGlobal("fetch", recuperada);
  await obtenerHeroes(1);
  expect(recuperada).toHaveBeenCalledTimes(1);
});

test("la petición del catálogo público no envía credenciales", async () => {
  const peticion = simularApi();
  vi.stubGlobal("fetch", peticion);
  await obtenerHeroes(1);
  const opciones = peticion.mock.calls[0] as unknown[];
  expect(opciones[1]).toBeUndefined();
});
