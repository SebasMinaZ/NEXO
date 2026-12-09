"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccion } from "../hooks/useAccion";
import { useConsulta } from "../hooks/useConsulta";
import { useToken } from "../context/sesion";
import { normalizarIds } from "../../../packages/dominio/normalizarIds";
import { actualizarEquipo, eliminarEquipo, obtenerEquipo, reemplazarEquipo, type Equipo } from "../lib/equipos";
import { AvisoError } from "./AvisoError";

const aNumeros = (texto: string) =>
  texto
    .split(",")
    .filter(parte => parte.trim() !== "")
    .map(Number);

// Formularios de edición. Se montan con los datos confirmados por la API y no se borran si hay un error.
function Edicion({ equipo, alCambiar }: { equipo: Equipo; alCambiar: () => void }) {
  const token = useToken();
  const [nombre, setNombre] = useState(equipo.nombre);
  const [nombreCompleto, setNombreCompleto] = useState(equipo.nombre);
  const [integrantes, setIntegrantes] = useState(equipo.integrantes.join(", "));
  const [idsInvalidos, setIdsInvalidos] = useState(false);
  const parcial = useAccion({ alNoDisponible: alCambiar });
  const completo = useAccion({ alNoDisponible: alCambiar });

  const editarNombre = async () => {
    const resultado = await parcial.ejecutar(() => actualizarEquipo(token, equipo.id, { nombre }));
    if (resultado.ok) alCambiar();
  };
  const reemplazar = async () => {
    // Paso 26: normalizarIds valida lo escrito. Si descarta algo (inválido o repetido), se avisa y no se envía.
    const escritos = aNumeros(integrantes);
    const validos = normalizarIds(escritos);
    if (validos.length !== escritos.length) {
      setIdsInvalidos(true);
      return;
    }
    setIdsInvalidos(false);
    const resultado = await completo.ejecutar(() =>
      reemplazarEquipo(token, equipo.id, { nombre: nombreCompleto, integrantes: validos }),
    );
    if (resultado.ok) alCambiar();
  };

  return (
    <>
      <form
        onSubmit={evento => {
          evento.preventDefault();
          void editarNombre();
        }}
      >
        <h2>Editar nombre</h2>
        <p>
          <label>
            Nombre <input value={nombre} onChange={evento => setNombre(evento.target.value)} />
          </label>
        </p>
        <button type="submit" disabled={parcial.pendiente}>
          Guardar nombre
        </button>
        {parcial.error && <AvisoError error={parcial.error} onReintentar={() => void editarNombre()} />}
      </form>
      <form
        onSubmit={evento => {
          evento.preventDefault();
          void reemplazar();
        }}
      >
        <h2>Reemplazar nombre e integrantes</h2>
        <p>
          <label>
            Nuevo nombre <input value={nombreCompleto} onChange={evento => setNombreCompleto(evento.target.value)} />
          </label>
        </p>
        <p>
          <label>
            IDs de héroes, separados por comas{" "}
            <input
              value={integrantes}
              onChange={evento => {
                setIntegrantes(evento.target.value);
                setIdsInvalidos(false);
              }}
            />
          </label>
        </p>
        {idsInvalidos && <p role="alert">Hay IDs inválidos o repetidos: usa enteros positivos sin repetir</p>}
        <button type="submit" disabled={completo.pendiente}>
          Reemplazar equipo
        </button>
        {completo.error && <AvisoError error={completo.error} onReintentar={() => void reemplazar()} />}
      </form>
    </>
  );
}

// Paso 18: ficha de un equipo por ID, con edición parcial (PATCH), reemplazo (PUT) y eliminación.
export function FichaEquipo({ id }: { id: number }) {
  const token = useToken();
  const router = useRouter();
  const { consulta, recargar } = useConsulta(obtenerEquipo, id);
  const borrado = useAccion({ mensajes: { 409: "Primero elimina sus asignaciones" } });

  const eliminar = async () => {
    const resultado = await borrado.ejecutar(() => eliminarEquipo(token, id));
    if (resultado.ok) router.push("/equipos");
  };

  return (
    <>
      <p>
        <Link href="/equipos">← Volver a mis equipos</Link>
      </p>
      {consulta.estado === "sinToken" && (
        <p role="status">
          Inicia sesión para ver este equipo: <Link href="/ingresar">Ingresar</Link>.
        </p>
      )}
      {consulta.estado === "cargando" && <p role="status">Cargando equipo…</p>}
      {consulta.estado === "error" && <AvisoError error={consulta.error} onReintentar={recargar} />}
      {consulta.estado === "listo" && (
        <>
          <h2>{consulta.datos.nombre}</h2>
          <ul>
            <li>ID {consulta.datos.id}</li>
            <li>Integrantes: {consulta.datos.integrantes.join(", ")}</li>
            <li>Coste: {consulta.datos.coste}</li>
            <li>Potencia: {consulta.datos.potencia}</li>
            <li>Roles: {consulta.datos.roles.join(", ") || "ninguno"}</li>
          </ul>
          <Edicion equipo={consulta.datos} alCambiar={recargar} />
          <button type="button" disabled={borrado.pendiente} onClick={() => void eliminar()}>
            Eliminar equipo
          </button>
          {borrado.error && <AvisoError error={borrado.error} />}
        </>
      )}
    </>
  );
}
