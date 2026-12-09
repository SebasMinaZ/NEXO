"use client";

import { useTokenTemporal } from "../context/tokenTemporal";

// TEMPORAL hasta el paso 19: campo para pegar el token de prueba. No se guarda en ningún almacenamiento.
export function CampoToken() {
  const { token, cambiarToken } = useTokenTemporal();
  return (
    <p>
      <label>
        Token de prueba (temporal){" "}
        <input
          type="password"
          autoComplete="off"
          value={token}
          onChange={evento => cambiarToken(evento.target.value)}
        />
      </label>{" "}
      <small>Solo en memoria: al recargar la página se pierde.</small>
    </p>
  );
}
