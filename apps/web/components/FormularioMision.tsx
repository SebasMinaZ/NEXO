"use client";

import Link from "next/link";
import { useState } from "react";
import { useSesion } from "../context/sesion";
import { useAccion } from "../hooks/useAccion";
import { misionSchema } from "../lib/formulario";
import { crearMision, type Lugar, type MisionCampana } from "../lib/misiones";
import { AvisoError } from "./AvisoError";
import estilos from "./Formulario.module.css";

type Props = {
  lugares: Lugar[];
  roles: string[];
};

type Campo = "nombre" | "lugarId" | "presupuesto" | "objetivo" | "rolesRequeridos";
type Errores = Partial<Record<Campo, string>>;

const esCampo = (valor: unknown): valor is Campo =>
  valor === "nombre" ||
  valor === "lugarId" ||
  valor === "presupuesto" ||
  valor === "objetivo" ||
  valor === "rolesRequeridos";

// Un campo vacío es NaN (y no 0), para que Zod diga "debe ser un número".
const aNumero = (texto: string) => (texto.trim() === "" ? NaN : Number(texto));

// Formulario de coordinación: publica una misión con POST /misiones. Solo el rol coordinador puede;
// la API responde 403 a un operador y el formulario lo muestra como «Acceso denegado».
export function FormularioMision({ lugares, roles }: Props) {
  const { sesion } = useSesion();
  const token = sesion?.token ?? "";
  const { error, pendiente, ejecutar } = useAccion({ mensajes: { 403: "Acceso denegado" } });
  const [nombre, setNombre] = useState("");
  const [lugarId, setLugarId] = useState("");
  const [presupuesto, setPresupuesto] = useState("");
  const [objetivo, setObjetivo] = useState("");
  const [elegidos, setElegidos] = useState<string[]>([]);
  const [errores, setErrores] = useState<Errores>({});
  const [creada, setCreada] = useState<MisionCampana | undefined>(undefined);

  if (!sesion) {
    return (
      <p role="status" className={estilos.nota}>
        Inicia sesión para publicar una misión: <Link href="/ingresar">Ingresar</Link>.
      </p>
    );
  }

  const alternarRol = (rol: string) =>
    setElegidos(actuales => (actuales.includes(rol) ? actuales.filter(actual => actual !== rol) : [...actuales, rol]));

  const enviar = async () => {
    setCreada(undefined);
    const validado = misionSchema.safeParse({
      nombre,
      lugarId: aNumero(lugarId),
      presupuesto: aNumero(presupuesto),
      objetivo: aNumero(objetivo),
      rolesRequeridos: elegidos,
    });
    if (!validado.success) {
      // Un error por campo: el primero que Zod encuentra en cada uno.
      const porCampo: Errores = {};
      for (const problema of validado.error.issues) {
        const campo = problema.path[0];
        if (esCampo(campo) && porCampo[campo] === undefined) porCampo[campo] = problema.message;
      }
      setErrores(porCampo);
      return;
    }
    setErrores({});
    const resultado = await ejecutar(() => crearMision(token, validado.data));
    if (resultado.ok) setCreada(resultado.valor);
  };

  const propiedades = (campo: Campo) => ({
    "aria-invalid": errores[campo] ? true : undefined,
    "aria-describedby": errores[campo] ? `error-${campo}` : undefined,
  });
  const mensaje = (campo: Campo) =>
    errores[campo] && (
      <span id={`error-${campo}`} role="alert" className={estilos.error}>
        {errores[campo]}
      </span>
    );

  return (
    <form
      className={estilos.formulario}
      onSubmit={evento => {
        evento.preventDefault();
        void enviar();
      }}
      noValidate
    >
      <label className={estilos.campo}>
        Nombre
        <input value={nombre} onChange={evento => setNombre(evento.target.value)} {...propiedades("nombre")} />
        {mensaje("nombre")}
      </label>
      <label className={estilos.campo}>
        Lugar
        <select value={lugarId} onChange={evento => setLugarId(evento.target.value)} {...propiedades("lugarId")}>
          <option value="">Elige un lugar</option>
          {lugares.map(lugar => (
            <option key={lugar.id} value={lugar.id}>
              {lugar.nombre}
            </option>
          ))}
        </select>
        {mensaje("lugarId")}
      </label>
      <label className={estilos.campo}>
        Presupuesto (1 a 1000 créditos)
        <input
          inputMode="numeric"
          value={presupuesto}
          onChange={evento => setPresupuesto(evento.target.value)}
          {...propiedades("presupuesto")}
        />
        {mensaje("presupuesto")}
      </label>
      <label className={estilos.campo}>
        Objetivo (1 a 400 puntos de potencia)
        <input
          inputMode="numeric"
          value={objetivo}
          onChange={evento => setObjetivo(evento.target.value)}
          {...propiedades("objetivo")}
        />
        {mensaje("objetivo")}
      </label>
      <fieldset className={estilos.grupo}>
        <legend>Roles requeridos</legend>
        <div className={estilos.opciones}>
          {roles.map(rol => (
            <label key={rol}>
              <input type="checkbox" checked={elegidos.includes(rol)} onChange={() => alternarRol(rol)} />
              {rol}
            </label>
          ))}
        </div>
        {mensaje("rolesRequeridos")}
      </fieldset>
      <button type="submit" className={estilos.primario} disabled={pendiente}>
        {pendiente ? "Publicando…" : "Publicar misión"}
      </button>
      {creada && (
        <p role="status" className={estilos.exito}>
          Misión publicada: {creada.nombre} · ID {creada.id}. <Link href="/">Ver la campaña</Link>
        </p>
      )}
      {error && (
        <div className={estilos.aviso}>
          <AvisoError error={error} siempreReintentar onReintentar={() => void enviar()} />
        </div>
      )}
    </form>
  );
}
