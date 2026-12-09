import { z } from "zod";

// nombre: se recorta y debe tener de 3 a 60 caracteres.
// integrantes: de 2 a 4 IDs enteros positivos, sin repetir.
export const equipoSchema = z.object({
  nombre: z.string("El nombre es obligatorio").trim().min(3, "Mínimo 3 caracteres").max(60, "Máximo 60 caracteres"),
  integrantes: z
    .array(z.number("El ID debe ser un número").int("El ID debe ser entero").positive("El ID debe ser positivo"))
    .min(2, "Elige al menos 2 integrantes")
    .max(4, "Elige máximo 4 integrantes")
    .refine(ids => new Set(ids).size === ids.length, "No repitas héroes"),
});

export function leerFormulario(form: FormData) {
  const datos = {
    nombre: form.get("nombre"),
    // getAll recoge todos los campos "integrantes"; cada ID llega como texto y se convierte a número.
    // Un campo vacío o con letras queda como NaN y Zod lo rechaza.
    integrantes: form
      .getAll("integrantes")
      .map(valor => (typeof valor === "string" && valor.trim() !== "" ? Number(valor) : NaN)),
  };
  return equipoSchema.safeParse(datos);
}
