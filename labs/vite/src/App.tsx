import { useState } from "react";
import { cargarJSON } from "@dominio/cargar";
import { validarCatalogo, validarPrimeraMision } from "@dominio/esquemas";
import { etiquetaMision } from "@dominio/etiqueta";
import { filtrarHeroes } from "@dominio/filtrar";
import { serializarFiltros } from "@dominio/filtros";
import { potenciaEquipo } from "@dominio/potencia";
import { sumarCreditos } from "@dominio/reclutar";
import { resumirEquipo } from "@dominio/resumir";
import type { Heroe } from "@dominio/tipos";
import { ProveedorEquipo, useEquipo } from "./equipo";
import { EstadoCatalogo } from "./EstadoCatalogo";
import { TarjetaHeroe } from "./TarjetaHeroe";
import { useCatalogo } from "./useCatalogo";
import { useMedia } from "./useMedia";

// Dirección del catálogo. VITE_CATALOGO_URL permite apuntar a un fixture local para probar errores.
const URL_CATALOGO =
  import.meta.env.VITE_CATALOGO_URL ||
  (import.meta.env.VITE_API_URL || "https://frontend-ucaldas-yanethm.fly.dev/api/nexo/v1") + "/catalogo";

// Paso 9: componente aparte para poder desmontarlo; al desmontarse, su hook cancela la petición.
function Catalogo() {
  // Paso 3: el catálogo es un solo estado EstadoCarga<Heroe[]>, ahora dentro del hook.
  const { catalogo, mision, reintentar, mostrarError } = useCatalogo(URL_CATALOGO);
  // Paso 2: héroe elegido con el botón «Reclutar» de una tarjeta.
  const [seleccionado, setSeleccionado] = useState<Heroe | null>(null);
  // Paso 4: texto del buscador. La lista filtrada se calcula en cada render, no se guarda en otro estado.
  // Paso 11: los filtros empiezan con lo que traiga la URL, para restaurar un enlace compartido.
  const [nombre, setNombre] = useState(() => new URLSearchParams(window.location.search).get("nombre") ?? "");
  const [rol, setRol] = useState(() => new URLSearchParams(window.location.search).get("rol") ?? "");
  const enlace = `${window.location.pathname}?${serializarFiltros(nombre, rol)}`;
  const heroes = catalogo.estado === "listo" ? catalogo.datos : [];
  const roles = [...new Set(heroes.map(heroe => heroe.rol))];
  const visibles = filtrarHeroes(heroes, nombre).filter(heroe => rol === "" || heroe.rol === rol);
  // Paso 10: el equipo llega del Context como IDs y se cruza con el catálogo, en orden de reclutamiento.
  const { ids, despachar } = useEquipo();
  const equipo = ids.flatMap(id => heroes.filter(heroe => heroe.id === id));
  // Paso 5: el resumen se calcula a partir del equipo.
  const resumen = resumirEquipo(equipo);
  // Paso 24: la potencia se calcula con la media de WASM si cargó, o con la de JavaScript si no.
  const { media, fuente, aviso } = useMedia();
  const potencia = potenciaEquipo(equipo, media);
  const rolesSinCubrir = roles.filter(rol => !equipo.some(heroe => heroe.rol === rol));
  // Paso 7: resultado de evaluar la misión.
  const [evaluacion, setEvaluacion] = useState<{ ids: number[]; mensaje: string } | null>(null);
  const etiqueta = etiquetaMision(mision);
  // Paso 8: pide el catálogo y descarga el módulo a la vez; si una de las dos tareas falla, se muestra el error.
  // Import dinámico (paso 7): el módulo solo se descarga cuando el usuario lo pide.
  const evaluar = async () => {
    try {
      const [datos, { evaluarMision }] = await Promise.all([
        cargarJSON<unknown>(URL_CATALOGO),
        import("@dominio/evaluarMision"),
      ]);
      validarCatalogo(datos);
      const misionActual = validarPrimeraMision(datos);
      if (misionActual) setEvaluacion({ ids, mensaje: evaluarMision(equipo, misionActual) });
    } catch (e: unknown) {
      mostrarError(e);
    }
  };
  return (
    <>
      {catalogo.estado === "listo" && (
        <>
          <h2>{catalogo.datos.length} héroes disponibles</h2>
          <p role="status">
            {seleccionado ? `Héroe seleccionado: ${seleccionado.nombre}` : "Aún no has reclutado a ningún héroe."}
          </p>
          <section>
            <h2>Misión: {etiqueta.nombre}</h2>
            <p>Presupuesto: {etiqueta.presupuesto} créditos</p>
            <p>Roles requeridos: {mision?.rolesRequeridos.join(", ") ?? "ninguno"}</p>
            {mision && (
              <button className="boton-primario" onClick={evaluar}>
                Evaluar misión
              </button>
            )}
            {evaluacion?.ids === ids && <p role="status">{evaluacion.mensaje}</p>}
          </section>
          <section>
            <h2>Resumen del equipo ({equipo.length}/4)</h2>
            {equipo.length > 0 && (
              <>
                <ul>
                  {equipo.map(heroe => (
                    <li key={heroe.id}>
                      {heroe.nombre}{" "}
                      <button
                        className="boton-primario"
                        aria-label={`Retirar a ${heroe.nombre}`}
                        onClick={() => despachar({ tipo: "retirar", id: heroe.id })}
                      >
                        Retirar
                      </button>
                    </li>
                  ))}
                </ul>
                <button className="boton-primario" onClick={() => despachar({ tipo: "vaciar" })}>
                  Vaciar equipo
                </button>
                <p>
                  Desglose del coste: {equipo.map(heroe => heroe.coste).join(" + ")} ={" "}
                  {sumarCreditos(...equipo.map(heroe => heroe.coste))}
                </p>
              </>
            )}
            {equipo.length === 4 && <p role="status">Equipo completo: no caben más héroes.</p>}
            <p>
              Coste: {resumen.coste} créditos · Potencia: {potencia} (calculada con {fuente})
            </p>
            {aviso && <p role="status">{aviso}</p>}
            <p>Roles: {resumen.roles.join(", ") || "ninguno"}</p>
            <p>
              Roles sin cubrir:{" "}
              {rolesSinCubrir
                .map(rol => `${rol} (por ejemplo, ${heroes.find(heroe => heroe.rol === rol)?.nombre})`)
                .join(", ") || "ninguno"}
            </p>
          </section>
          <label>
            Buscar por nombre <input type="search" value={nombre} onChange={evento => setNombre(evento.target.value)} />
          </label>
          <label>
            Filtrar por rol{" "}
            <select value={rol} onChange={evento => setRol(evento.target.value)}>
              <option value="">Todos</option>
              {roles.map(opcion => (
                <option key={opcion} value={opcion}>
                  {opcion}
                </option>
              ))}
            </select>
          </label>
          <a href={enlace}>Compartir filtros</a>
        </>
      )}
      {/* Paso 12: carga, error, lista vacía y selección rápida de los héroes filtrados. */}
      <EstadoCatalogo
        estado={catalogo.estado}
        heroes={visibles}
        error={catalogo.estado === "error" ? catalogo.mensaje : undefined}
        onReintentar={reintentar}
        onSeleccionar={id => setSeleccionado(heroes.find(heroe => heroe.id === id) ?? null)}
      />
      {catalogo.estado === "listo" && (
        <div className="catalogo">
          {visibles.map(heroe => (
            <TarjetaHeroe
              key={heroe.id}
              heroe={heroe}
              onReclutar={heroe => {
                setSeleccionado(heroe);
                despachar({ tipo: "añadir", id: heroe.id });
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}

export function App() {
  const [catalogoVisible, setCatalogoVisible] = useState(true);
  return (
    <main>
      <header>
        <p className="kicker">Reto 04 / Mi laboratorio</p>
        <h1>NEXO · Laboratorio Vite</h1>
        <p>Tu central empieza aquí. Completa cada paso y mira cómo crece.</p>
      </header>
      <button className="boton-primario" onClick={() => setCatalogoVisible(visible => !visible)}>
        {catalogoVisible ? "Ocultar catálogo" : "Mostrar catálogo"}
      </button>
      {/* El proveedor queda por encima de Catalogo: el equipo se conserva al ocultarlo. */}
      <ProveedorEquipo>{catalogoVisible && <Catalogo />}</ProveedorEquipo>
    </main>
  );
}
