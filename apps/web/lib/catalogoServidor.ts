export async function cargarCatalogoServidor(api: string): Promise<unknown> {
  const response = await fetch(`${api.replace(/\/$/, "")}/catalogo`, { cache: "no-store" });
  if (!response.ok) {
    const error = new Error(`No pudimos cargar el catálogo (error ${response.status})`);
    throw Object.assign(error, { status: response.status });
  }
  return response.json();
}
