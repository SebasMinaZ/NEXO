"use client";

import { useState } from "react";
import { useSesion } from "../context/sesion";
import { iniciarSesion, registrarUsuario } from "../lib/autenticacion";
import { aErrorUi, type ErrorUi } from "../lib/errorUi";

type Modo = "ingresar" | "registrar";

// Pasos 19: formulario de ingreso y de registro en la misma página. Un 401 aquí es "login rechazado"
// (un error del formulario), no una sesión vencida: por eso no se limpia ninguna sesión.
export function FormularioAcceso() {
  const { guardarSesion } = useSesion();
  const [modo, setModo] = useState<Modo>("ingresar");
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<ErrorUi | undefined>(undefined);
  const registrando = modo === "registrar";

  const enviar = async () => {
    setCargando(true);
    setError(undefined);
    try {
      const datos = { usuario, clave };
      guardarSesion(await (registrando ? registrarUsuario(datos) : iniciarSesion(datos)));
    } catch (e: unknown) {
      setError(aErrorUi(e));
    } finally {
      setCargando(false);
    }
  };

  const cambiarModo = () => {
    setModo(registrando ? "ingresar" : "registrar");
    setError(undefined);
  };

  return (
    <form
      onSubmit={evento => {
        evento.preventDefault();
        void enviar();
      }}
    >
      <h2>{registrando ? "Crear cuenta" : "Ingresar"}</h2>
      <p>
        <label>
          Alias <input autoComplete="username" value={usuario} onChange={evento => setUsuario(evento.target.value)} />
        </label>
      </p>
      <p>
        <label>
          Clave{" "}
          <input
            type="password"
            autoComplete={registrando ? "new-password" : "current-password"}
            value={clave}
            onChange={evento => setClave(evento.target.value)}
          />
        </label>
      </p>
      <button type="submit" disabled={cargando}>
        {cargando ? (registrando ? "Creando cuenta…" : "Ingresando…") : registrando ? "Crear cuenta" : "Ingresar"}
      </button>
      {error && (
        <div role="alert">
          <p>{error.mensaje}</p>
          {error.sinConexion && (
            <button type="button" onClick={() => void enviar()} disabled={cargando}>
              Reintentar
            </button>
          )}
        </div>
      )}
      <p>
        {registrando ? "¿Ya tienes cuenta? " : "¿No tienes cuenta? "}
        <button type="button" onClick={cambiarModo}>
          {registrando ? "Ingresar" : "Regístrate"}
        </button>
      </p>
    </form>
  );
}
