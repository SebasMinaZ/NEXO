export type Equipo = {
  id: number;
  usuarioId: number;
  nombre: string;
  integrantes: number[];
  coste: number;
  potencia: number;
  roles: string[];
};

const esObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === "object" && valor !== null && !Array.isArray(valor);

const esEnteroPositivo = (valor: unknown): valor is number =>
  typeof valor === "number" && Number.isInteger(valor) && valor > 0;

// Number.isFinite descarta NaN e Infinity; el 0 es válido, un negativo no.
const esNumeroNoNegativo = (valor: unknown): valor is number =>
  typeof valor === "number" && Number.isFinite(valor) && valor >= 0;

// Type guard: si devuelve true, TypeScript sabe que el valor es un Equipo completo.
export function esEquipo(valor: unknown): valor is Equipo {
  return (
    esObjeto(valor) &&
    esEnteroPositivo(valor.id) &&
    esEnteroPositivo(valor.usuarioId) &&
    typeof valor.nombre === "string" &&
    Array.isArray(valor.integrantes) &&
    valor.integrantes.every(esEnteroPositivo) &&
    esNumeroNoNegativo(valor.coste) &&
    esNumeroNoNegativo(valor.potencia) &&
    Array.isArray(valor.roles) &&
    valor.roles.every(rol => typeof rol === "string")
  );
}

export function interpretarEquipo(valor: unknown): { ok: true; equipo: Equipo } | { ok: false; error: string } {
  if (esEquipo(valor)) return { ok: true, equipo: valor };
  return { ok: false, error: "Respuesta inválida" };
}
