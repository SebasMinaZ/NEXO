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

// Una misión nueva: presupuesto de 1 a 1000, objetivo de 1 a 400 y al menos un rol, sin repetir.
export const misionSchema = z.object({
  nombre: z.string("El nombre es obligatorio").trim().min(3, "Mínimo 3 caracteres").max(60, "Máximo 60 caracteres"),
  lugarId: z.number("Elige un lugar").int("Elige un lugar").positive("Elige un lugar"),
  presupuesto: z
    .number("El presupuesto debe ser un número")
    .int("El presupuesto debe ser entero")
    .min(1, "El presupuesto mínimo es 1")
    .max(1000, "El presupuesto máximo es 1000"),
  objetivo: z
    .number("El objetivo debe ser un número")
    .int("El objetivo debe ser entero")
    .min(1, "El objetivo mínimo es 1")
    .max(400, "El objetivo máximo es 400"),
  rolesRequeridos: z
    .array(z.string())
    .min(1, "Elige al menos un rol")
    .refine(roles => new Set(roles).size === roles.length, "No repitas roles"),
});

// El acceso: la API decide si el alias y la clave valen; aquí solo se evita enviar campos vacíos.
export const accesoSchema = z.object({
  usuario: z.string("Escribe tu alias").trim().min(1, "Escribe tu alias"),
  clave: z.string("Escribe tu clave").min(1, "Escribe tu clave"),
});
