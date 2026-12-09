const quitarBarras = (url: string): string => url.replace(/\/+$/, "");

async function estadoDe(url: string): Promise<number | null> {
  try {
    const respuesta = await fetch(url);
    return respuesta.status;
  } catch {
    return null;
  }
}

export async function comprobarPublicacion(
  frontend: string,
  api: string,
): Promise<{ lista: boolean; frontend: number | null; api: number | null }> {
  const [estadoFrontend, estadoApi] = await Promise.all([
    estadoDe(`${quitarBarras(frontend)}/catalogo`),
    estadoDe(`${quitarBarras(api)}/salud`),
  ]);
  return { lista: estadoFrontend === 200 && estadoApi === 200, frontend: estadoFrontend, api: estadoApi };
}
