import { expect, test } from "vitest";
import { contraste, cumpleAA } from "../packages/estilos/contraste";
import primitivos from "../packages/estilos/primitivos.css?raw";
import semanticos from "../packages/estilos/semanticos.css?raw";

// Los colores se leen de los CSS de tokens: si alguien cambia un token, estas pruebas lo notan.
// En cada archivo gana la primera declaración (la de :root, no la del tema).
function declaraciones(css: string): Map<string, string> {
  const mapa = new Map<string, string>();
  for (const [, nombre, valor] of css.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
    if (!mapa.has(nombre)) mapa.set(nombre, valor.trim());
  }
  return mapa;
}

const mapaPrimitivos = declaraciones(primitivos);
const mapaSemanticos = declaraciones(semanticos);

function primitivo(nombre: string): string {
  const valor = mapaPrimitivos.get(nombre);
  if (!valor) throw new Error(`No existe el primitivo ${nombre}`);
  return valor;
}

// Resuelve un token semántico hasta su hexadecimal.
function semantico(nombre: string): string {
  const referencia = mapaSemanticos.get(nombre)?.match(/^var\((--[\w-]+)\)$/);
  if (!referencia) throw new Error(`No existe el semántico ${nombre}`);
  return primitivo(referencia[1]);
}

const pares = [
  { uso: "texto sobre superficie", texto: "--color-texto", fondo: "--color-superficie", razon: 14.03 },
  { uso: "texto suave sobre superficie", texto: "--color-texto-suave", fondo: "--color-superficie", razon: 9.98 },
  { uso: "texto tenue sobre superficie", texto: "--color-texto-tenue", fondo: "--color-superficie", razon: 7.51 },
  { uso: "acento sobre fondo", texto: "--color-acento", fondo: "--color-fondo", razon: 13.82 },
  { uso: "texto sobre acento (lima)", texto: "--color-sobre-acento", fondo: "--color-acento", razon: 12.43 },
];

test.each(pares)("$uso cumple AA con razón $razon", ({ texto, fondo, razon }) => {
  expect(contraste(semantico(texto), semantico(fondo))).toBe(razon);
  expect(cumpleAA(semantico(texto), semantico(fondo))).toBe(true);
});

test("texto sobre acento en el tema dorado (oro) cumple AA", () => {
  const oro = primitivo("--nexo-oro-300");
  expect(contraste(semantico("--color-sobre-acento"), oro)).toBe(9.61);
  expect(cumpleAA(semantico("--color-sobre-acento"), oro)).toBe(true);
});

test("el borde sobre el fondo no llega a AA y el borde fuerte sí", () => {
  const fondo = semantico("--color-fondo");
  expect(contraste(semantico("--color-borde"), fondo)).toBe(1.71);
  expect(cumpleAA(semantico("--color-borde"), fondo, true)).toBe(false);
  expect(cumpleAA(semantico("--color-borde-fuerte"), fondo, true)).toBe(true);
});

test("negro sobre blanco da 21 en cualquier orden", () => {
  expect(contraste("#000000", "#ffffff")).toBe(21);
  expect(contraste("#ffffff", "#000000")).toBe(21);
});

test("distingue texto grande y rechaza colores inválidos", () => {
  expect(cumpleAA("#777777", "#ffffff")).toBe(false);
  expect(cumpleAA("#777777", "#ffffff", true)).toBe(true);
  expect(() => contraste("#fff", "#000000")).toThrow("#rrggbb");
});
