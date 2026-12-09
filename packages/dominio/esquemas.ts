import { z } from "zod";
import { esObjeto } from "./estado";
import type { Heroe, Mision } from "./tipos";

// Esquema de un héroe: lo que el catálogo debe traer para que la app pueda usarlo.
// Los campos que no aparecen aquí (slug, poder, descripcion…) se descartan al validar.
const esquemaHeroe = z.object({
  id: z.number().int(),
  nombre: z.string().min(1),
  rol: z.string().min(1),
  coste: z.number(),
  fuerza: z.number(),
  inteligencia: z.number(),
  velocidad: z.number(),
  arte: z
    .object({
      retrato: z.string(),
      columna: z.number(),
      fila: z.number(),
      columnas: z.number(),
      filas: z.number(),
    })
    .optional(),
});

const esquemaCatalogo = z.object({ heroes: z.array(esquemaHeroe) });

// Paso 7: las misiones se validan aparte para que un fallo en ellas no bloquee los héroes.
const esquemaMision = z.object({
  id: z.number().int(),
  nombre: z.string(),
  presupuesto: z.number(),
  objetivo: z.number(),
  rolesRequeridos: z.array(z.string()),
});

const esquemaMisiones = z.object({ misiones: z.array(esquemaMision) });

/** Devuelve la primera misión válida del catálogo, o undefined si no hay o vienen mal. */
export function validarPrimeraMision(datos: unknown): Mision | undefined {
  const resultado = esquemaMisiones.safeParse(datos);
  return resultado.success ? resultado.data.misiones[0] : undefined;
}

/**
 * Valida en ejecución la respuesta del catálogo antes de guardarla.
 * TypeScript solo revisa el código al compilar; los datos que llegan de la API
 * pueden venir con otra forma, por eso se comprueban aquí.
 */
export function validarCatalogo(datos: unknown): Heroe[] {
  if (!esObjeto(datos)) throw new Error("Catálogo inválido: la respuesta no es un objeto");
  const resultado = esquemaCatalogo.safeParse(datos);
  if (!resultado.success) {
    const problema = resultado.error.issues[0];
    throw new Error(`Catálogo inválido en ${problema.path.join(".")}: ${problema.message}`);
  }
  return resultado.data.heroes;
}
