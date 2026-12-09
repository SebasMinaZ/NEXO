// Héroes de ejemplo para el laboratorio (copiados del catálogo v1). El laboratorio es aislado: no llama a la API.
export type Heroe = {
  id: number;
  nombre: string;
  rol: string;
  coste: number;
  fuerza: number;
  inteligencia: number;
  velocidad: number;
};

export const LIMITE = 100;
export const MAXIMO = 4;

export const heroes: Heroe[] = [
  { id: 1, nombre: "Voltaria", rol: "Vanguardia", coste: 18, fuerza: 45, inteligencia: 50, velocidad: 40 },
  { id: 2, nombre: "Órbita", rol: "Control", coste: 25, fuerza: 58, inteligencia: 67, velocidad: 59 },
  { id: 3, nombre: "Cobalto", rol: "Soporte", coste: 32, fuerza: 71, inteligencia: 84, velocidad: 78 },
  { id: 4, nombre: "Bruma", rol: "Vanguardia", coste: 39, fuerza: 84, inteligencia: 51, velocidad: 97 },
  { id: 5, nombre: "Prisma", rol: "Control", coste: 23, fuerza: 97, inteligencia: 68, velocidad: 56 },
  { id: 6, nombre: "Raíz", rol: "Soporte", coste: 30, fuerza: 55, inteligencia: 85, velocidad: 75 },
];

// Potencia como en el paso 5: suma de fuerza + inteligencia + velocidad, entre 3, redondeada solo al final.
export const potenciaDe = (equipo: Heroe[]) =>
  Math.round(equipo.reduce((total, heroe) => total + heroe.fuerza + heroe.inteligencia + heroe.velocidad, 0) / 3);

// Secuencia de prueba para comparar los dos enfoques con las mismas acciones:
// vaciar, reclutar 4 héroes y retirar el primero.
export type Paso = { tipo: "reclutar"; heroe: Heroe } | { tipo: "retirar"; indice: number };
export const SECUENCIA: Paso[] = [
  { tipo: "reclutar", heroe: heroes[0] },
  { tipo: "reclutar", heroe: heroes[1] },
  { tipo: "reclutar", heroe: heroes[2] },
  { tipo: "retirar", indice: 0 },
  { tipo: "reclutar", heroe: heroes[3] },
];

// Pausa entre pasos para que cada acción se renderice por separado (React agrupa las que ocurren juntas).
export const esperar = () => new Promise(resolver => setTimeout(resolver, 60));
