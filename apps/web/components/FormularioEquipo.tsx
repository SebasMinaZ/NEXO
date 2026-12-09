"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { useToken } from "../context/sesion";
import { useAccion } from "../hooks/useAccion";
import { crearEquipo, type Equipo } from "../lib/equipos";
import { equipoSchema } from "../lib/formulario";
import { AvisoError } from "./AvisoError";

// useFieldArray necesita objetos ({ id }) para los campos dinámicos, pero la API recibe number[].
// Este esquema pasa de uno a otro y delega las reglas en equipoSchema (el del paso 20).
const esquemaFormulario = z.object({
  nombre: equipoSchema.shape.nombre,
  integrantes: z
    .array(z.object({ id: z.string() }))
    .transform(campos => campos.map(campo => (campo.id.trim() === "" ? NaN : Number(campo.id))))
    .pipe(equipoSchema.shape.integrantes),
});

type Valores = z.input<typeof esquemaFormulario>;
const vacio: Valores = { nombre: "", integrantes: [{ id: "" }, { id: "" }] };
const MAXIMO = 4;

// Paso 17: crear un equipo con POST /equipos. Paso 20: React Hook Form + Zod, integrantes dinámicos
// y un error junto a cada campo. Solo se envía a la API lo que Zod validó.
export function FormularioEquipo({ onGuardado }: { onGuardado?: () => void }) {
  const token = useToken();
  const [guardado, setGuardado] = useState<Equipo | undefined>(undefined);
  const { error, pendiente, ejecutar } = useAccion();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Valores, unknown, z.output<typeof esquemaFormulario>>({
    resolver: zodResolver(esquemaFormulario),
    defaultValues: vacio,
  });
  const { fields, append, remove } = useFieldArray({ control, name: "integrantes" });

  // handleSubmit solo llama a esta función cuando la validación de Zod fue exitosa.
  const guardar = handleSubmit(async datos => {
    const resultado = await ejecutar(() => crearEquipo(token, datos));
    if (resultado.ok) {
      setGuardado(resultado.valor);
      reset(vacio);
      onGuardado?.();
    }
  });
  const errorLista = errors.integrantes?.root?.message ?? errors.integrantes?.message;

  return (
    <form onSubmit={evento => void guardar(evento)} noValidate>
      <h2>Crear equipo</h2>
      <p>
        <label>
          Nombre del equipo <input aria-invalid={errors.nombre ? true : undefined} {...register("nombre")} />
        </label>
        {errors.nombre && <span role="alert"> {errors.nombre.message}</span>}
      </p>
      <fieldset>
        <legend>Integrantes (2 a {MAXIMO} IDs de héroes)</legend>
        {fields.map((campo, indice) => (
          <p key={campo.id}>
            <label>
              Integrante {indice + 1}{" "}
              <input
                inputMode="numeric"
                aria-invalid={errors.integrantes?.[indice] ? true : undefined}
                {...register(`integrantes.${indice}.id`)}
              />
            </label>{" "}
            <button type="button" onClick={() => remove(indice)} aria-label={`Quitar integrante ${indice + 1}`}>
              Quitar
            </button>
            {errors.integrantes?.[indice] && (
              <span role="alert">
                {" "}
                {errors.integrantes[indice]?.message ?? errors.integrantes[indice]?.id?.message}
              </span>
            )}
          </p>
        ))}
        {errorLista && <p role="alert">{errorLista}</p>}
        <button type="button" disabled={fields.length >= MAXIMO} onClick={() => append({ id: "" })}>
          Agregar integrante
        </button>
      </fieldset>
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
