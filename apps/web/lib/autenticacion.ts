import { esObjeto, pedir, pedirPrivado, solicitarPrivado } from "./api";

export type Credenciales = { usuario: string; clave: string };
export type Usuario = { id: number; usuario: string; rol: "operador" | "coordinador" };
export type Sesion = { token: string; expiraEn: string; usuario: Usuario };

// Las respuestas externas se validan antes de usarlas.
const esUsuario = (valor: unknown): valor is Usuario =>
  esObjeto(valor) &&
  typeof valor.id === "number" &&
  typeof valor.usuario === "string" &&
  (valor.rol === "operador" || valor.rol === "coordinador");

const esSesion = (valor: unknown): valor is Sesion =>
  esObjeto(valor) && typeof valor.token === "string" && typeof valor.expiraEn === "string" && esUsuario(valor.usuario);

// Registro y login no llevan token. Solo se envían usuario y clave: el ID y el rol los asigna la API.
function enviarCredenciales(ruta: string, datos: Credenciales): Promise<Sesion> {
  return pedir(ruta, esSesion, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario: datos.usuario, clave: datos.clave }),
  });
}

export function registrarUsuario(datos: Credenciales): Promise<Sesion> {
  return enviarCredenciales("/auth/registro", datos);
}

export function iniciarSesion(datos: Credenciales): Promise<Sesion> {
  return enviarCredenciales("/auth/login", datos);
}

export function obtenerUsuarioActual(token: string): Promise<Usuario> {
  return pedirPrivado("/auth/me", token, "GET", esUsuario);
}

// El 204 no tiene cuerpo: no se llama a response.json().
export async function cerrarSesion(token: string): Promise<void> {
  await solicitarPrivado("/auth/logout", token, "POST");
}
