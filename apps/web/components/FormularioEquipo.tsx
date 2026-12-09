"use client";

import { useState } from "react";
import { useTokenTemporal } from "../context/tokenTemporal";
import { useAccion } from "../hooks/useAccion";
import { crearEquipo, type Equipo } from "../lib/equipos";
import { AvisoError } from "./AvisoError";

// Paso 17: formulario para crear un equipo con POST /equipos. Paso 18: avisa a la lista para reconsultarla.
export function FormularioEquipo({ onGuardado }: { onGuardado?: () => void }) {
  const { token } = useTokenTemporal();
  const [nombre, setNombre] = useState("");
  const [integrantes, setIntegrantes] = useState("");
  const [guardado, setGuardado] = useState<Equipo | undefined>(undefined);
  const { error, pendiente, ejecutar } = useAccion();

  const guardar = async () => {
    const ids = integrantes
      .split(",")
      .filter(parte => parte.trim() !== "")
      .map(Number);
    const resultado = await ejecutar(() => crearEquipo(token, { nombre, integrantes: ids }));
    if (resultado.ok) {
      setGuardado(resultado.valor);
      onGuardado?.();
    }
  };

  return (
    <form
      onSubmit={evento => {
        evento.preventDefault();
        void guardar();
      }}
    >
      <h2>Crear equipo</h2>
      <p>
        <label>
          Nombre del equipo <input value={nombre} onChange={evento => setNombre(evento.target.value)} />
        </label>
      </p>
      <p>
        <label>
          IDs de héroes, separados por comas{" "}
          <input value={integrantes} onChange={evento => setIntegrantes(evento.target.value)} />
        </label>
      </p>
      <button type="submit" disabled={pendiente}>
        {pendiente ? "Guardando…" : "Guardar equipo"}
      </button>
      {guardado && (
        <p role="status">
          Equipo guardado: {guardado.nombre} · ID {guardado.id} · coste {guardado.coste} · potencia {guardado.potencia}
        </p>
      )}
      {error && <AvisoError error={error} onReintentar={() => void guardar()} />}
    </form>
  );
}
