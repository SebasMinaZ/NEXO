export async function cargarJSON<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`No pudimos cargar los datos (error ${response.status})`);
  return response.json();
}
