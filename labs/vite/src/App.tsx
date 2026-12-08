import { useEffect, useState } from "react";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { validarCatalogo } from "../../../packages/dominio/esquemas";
import type { Heroe } from "../../../packages/dominio/tipos";
import { TarjetaHeroe } from "./TarjetaHeroe";

// Dirección del catálogo. VITE_CATALOGO_URL permite apuntar a un fixture local para probar errores.
const URL_CATALOGO =
  import.meta.env.VITE_CATALOGO_URL ||
  (import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo";

export function App() {
  // Paso 3: un solo estado con tres formas posibles (unión discriminada) en vez de tres estados sueltos.
  const [catalogo, setCatalogo] = useState<EstadoCarga<Heroe[]>>({ estado: "cargando" });
  const [intento, setIntento] = useState(0);
  // Paso 2: héroe elegido con el botón «Reclutar» de una tarjeta.
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    setCatalogo({ estado: "cargando" });
    fetch(URL_CATALOGO, { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error("No pudimos cargar los héroes"); return r.json(); })
      .then((datos: unknown) => setCatalogo({ estado: "listo", datos: validarCatalogo(datos) }))
      .catch((e: unknown) => { if (!controller.signal.aborted) setCatalogo({ estado: "error", mensaje: e instanceof Error ? e.message : String(e) }); });
    return () => controller.abort();
  }, [intento]);
  return <main>
    <header><p>RETO 04 / MI LABORATORIO</p><h1>NEXO · Laboratorio Vite</h1><p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p></header>
    {catalogo.estado === "cargando" && <p role="status">Buscando héroes…</p>}
    {catalogo.estado === "error" && <div role="alert"><p>{catalogo.mensaje}</p><button onClick={() => setIntento(n => n + 1)}>Reintentar</button></div>}
    {catalogo.estado === "listo" && <>
      <h2>{catalogo.datos.length} héroes disponibles</h2>
      <p role="status">{seleccionado ? `Héroe seleccionado: ${seleccionado.nombre}` : "Aún no has reclutado a ningún héroe."}</p>
      <div className="catalogo">{catalogo.datos.map(heroe => <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={heroe => setSeleccionado(heroe)} />)}</div>
    </>}
  </main>;
}