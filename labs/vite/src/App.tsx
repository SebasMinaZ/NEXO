import { useEffect, useState } from "react";
import type { EstadoCarga } from "../../../packages/dominio/estado";
import { validarCatalogo, validarPrimeraMision } from "../../../packages/dominio/esquemas";
import { etiquetaMision } from "../../../packages/dominio/etiqueta";
import { filtrarHeroes } from "../../../packages/dominio/filtrar";
import { reclutar, sumarCreditos } from "../../../packages/dominio/reclutar";
import { resumirEquipo } from "../../../packages/dominio/resumir";
import type { Heroe, Mision } from "../../../packages/dominio/tipos";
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
  // Paso 4: texto del buscador. La lista filtrada se calcula en cada render, no se guarda en otro estado.
  const [busqueda, setBusqueda] = useState("");
  const heroes = catalogo.estado === "listo" ? catalogo.datos : [];
  const visibles = filtrarHeroes(heroes, busqueda);
  // Paso 6: equipo de hasta 4 héroes distintos. reclutar nunca modifica el array actual.
  const [equipo, setEquipo] = useState<Heroe[]>([]);
  // Paso 5: el resumen se calcula a partir del equipo.
  const resumen = resumirEquipo(equipo);
  const rolesSinCubrir = [...new Set(heroes.map(heroe => heroe.rol))].filter(rol => !equipo.some(heroe => heroe.rol === rol));
  // Paso 7: primera misión del catálogo y resultado de evaluarla.
  const [mision, setMision] = useState<Mision | undefined>(undefined);
  const [evaluacion, setEvaluacion] = useState<{ equipo: Heroe[]; mensajes: string[] } | null>(null);
  const etiqueta = etiquetaMision(mision);
  // Import dinámico: el módulo de evaluación solo se descarga cuando el usuario lo pide.
  const evaluar = async (misionActual: Mision) => {
    try {
      const { evaluarMision } = await import("../../../packages/dominio/evaluarMision");
      const problemas = evaluarMision(equipo, misionActual);
      setEvaluacion({ equipo, mensajes: problemas.length > 0 ? problemas : ["El equipo cumple la misión."] });
    } catch (error: unknown) {
      setEvaluacion({ equipo, mensajes: ["No pudimos cargar la evaluación. Recarga la página."] });
    }
  };
  useEffect(() => {
    const controller = new AbortController();
    setCatalogo({ estado: "cargando" });
    fetch(URL_CATALOGO, { signal: controller.signal })
      .then(r => { if (!r.ok) throw new Error("No pudimos cargar los héroes"); return r.json(); })
      .then((datos: unknown) => {
        setCatalogo({ estado: "listo", datos: validarCatalogo(datos) });
        setMision(validarPrimeraMision(datos));
      })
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
      <section>
        <h2>Misión: {etiqueta.nombre}</h2>
        <p>Presupuesto: {etiqueta.presupuesto} créditos</p>
        <p>Roles requeridos: {mision?.rolesRequeridos.join(", ") ?? "ninguno"}</p>
        {mision && <button onClick={() => evaluar(mision)}>Evaluar misión</button>}
        {evaluacion?.equipo === equipo && <div role="status">{evaluacion.mensajes.map(mensaje => <p key={mensaje}>{mensaje}</p>)}</div>}
      </section>
      <section>
        <h2>Resumen del equipo ({equipo.length}/4)</h2>
        {equipo.length > 0 && <>
          <ul>{equipo.map(heroe => <li key={heroe.id}>{heroe.nombre}</li>)}</ul>
          <p>Desglose del coste: {equipo.map(heroe => heroe.coste).join(" + ")} = {sumarCreditos(...equipo.map(heroe => heroe.coste))}</p>
        </>}
        {equipo.length === 4 && <p role="status">Equipo completo: no caben más héroes.</p>}
        <p>Coste: {resumen.coste} créditos · Potencia: {resumen.potencia}</p>
        <p>Roles: {resumen.roles.join(", ") || "ninguno"}</p>
        <p>Roles sin cubrir: {rolesSinCubrir.map(rol => `${rol} (por ejemplo, ${heroes.find(heroe => heroe.rol === rol)?.nombre})`).join(", ") || "ninguno"}</p>
      </section>
      <label>Buscar por nombre <input type="search" value={busqueda} onChange={evento => setBusqueda(evento.target.value)} /></label>
      {visibles.length === 0 && <p role="status">Ningún héroe coincide con la búsqueda.</p>}
      <div className="catalogo">{visibles.map(heroe => <TarjetaHeroe key={heroe.id} heroe={heroe} onReclutar={heroe => { setSeleccionado(heroe); setEquipo(actual => reclutar(actual, heroe)); }} />)}</div>
    </>}
  </main>;
}