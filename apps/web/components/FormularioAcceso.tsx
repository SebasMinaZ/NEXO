"use client";

import { useState } from "react";
import { useSesion } from "../context/sesion";
import { iniciarSesion, registrarUsuario } from "../lib/autenticacion";
import { aErrorUi, type ErrorUi } from "../lib/errorUi";
import { accesoSchema } from "../lib/formulario";
import estilos from "./Formulario.module.css";

type Modo = "ingresar" | "registrar";
type Errores = { usuario?: string; clave?: string };

// Pasos 19 y 20: formulario de ingreso y de registro en la misma página. Un 401 aquí es "login rechazado"
// (un error del formulario), no una sesión vencida: por eso no se limpia ninguna sesión.
// Antes de enviar se revisa que los campos no estén vacíos; lo demás lo decide la API.
export function FormularioAcceso() {
  const { guardarSesion } = useSesion();
  const [modo, setModo] = useState<Modo>("ingresar");
  const [usuario, setUsuario] = useState("");
  const [clave, setClave] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<ErrorUi | undefined>(undefined);
  const [errores, setErrores] = useState<Errores>({});
  const registrando = modo === "registrar";

  const enviar = async () => {
    const validado = accesoSchema.safeParse({ usuario, clave });
    if (!validado.success) {
      const porCampo: Errores = {};
      for (const problema of validado.error.issues) {
        if (problema.path[0] === "usuario" && porCampo.usuario === undefined) porCampo.usuario = problema.message;
        if (problema.path[0] === "clave" && porCampo.clave === undefined) porCampo.clave = problema.message;
      }
      setErrores(porCampo);
      setError(undefined);
      return;
    }
    setErrores({});
    setCargando(true);
    setError(undefined);
    try {
      guardarSesion(await (registrando ? registrarUsuario(validado.data) : iniciarSesion(validado.data)));
    } catch (e: unknown) {
      setError(aErrorUi(e));
    } finally {
      setCargando(false);
    }
  };

  const cambiarModo = () => {
    setModo(registrando ? "ingresar" : "registrar");
    setError(undefined);
    setErrores({});
  };

  return (
    <form
      className={estilos.formulario}
      noValidate
      onSubmit={evento => {
        evento.preventDefault();
        void enviar();
      }}
    >
      <h2>{registrando ? "Crear cuenta" : "Ingresar"}</h2>
      <label className={estilos.campo}>
        Alias
        <input
          autoComplete="username"
          value={usuario}
          onChange={evento => setUsuario(evento.target.value)}
          aria-invalid={errores.usuario ? true : undefined}
          aria-describedby={errores.usuario ? "error-usuario" : undefined}
        />
        {errores.usuario && (
          <span id="error-usuario" role="alert" className={estilos.error}>
            {errores.usuario}
          </span>
        )}
      </label>
      <label className={estilos.campo}>
        Clave
        <input
          type="password"
          autoComplete={registrando ? "new-password" : "current-password"}
          value={clave}
          onChange={evento => setClave(evento.target.value)}
          aria-invalid={errores.clave ? true : undefined}
          aria-describedby={errores.clave ? "error-clave" : undefined}
        />
        {errores.clave && (
          <span id="error-clave" role="alert" className={estilos.error}>
            {errores.clave}
          </span>
        )}
      </label>
      <button type="submit" className={estilos.primario} disabled={cargando}>
        {cargando ? (registrando ? "Creando cuenta…" : "Ingresando…") : registrando ? "Crear cuenta" : "Ingresar"}
      </button>
      {error && (
        <div role="alert" className={estilos.aviso}>
          <p>{error.mensaje}</p>
          {error.sinConexion && (
            <button type="button" className={estilos.enlace} onClick={() => void enviar()} disabled={cargando}>
              Reintentar
            </button>
          )}
        </div>
      )}
      <p className={estilos.nota}>
        {registrando ? "¿Ya tienes cuenta? " : "¿No tienes cuenta? "}
        <button type="button" className={estilos.enlace} onClick={cambiarModo}>
          {registrando ? "Ingresar" : "Regístrate"}
        </button>
      </p>
    </form>
  );
}
