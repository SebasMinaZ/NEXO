"use server";

import { revalidatePath } from "next/cache";
import { invalidarCatalogo } from "../../lib/catalogo";

// Paso 25: invalida la caché del catálogo público (global, de todos los visitantes) y vuelve a renderizar /catalogo.
export async function actualizarCatalogo(): Promise<void> {
  invalidarCatalogo();
  revalidatePath("/catalogo");
}
