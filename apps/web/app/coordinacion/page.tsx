import { FormularioMision } from "../../components/FormularioMision";
import estilos from "../../components/Formulario.module.css";
import { obtenerTodosLosHeroes } from "../../lib/catalogo";
import { obtenerLugares } from "../../lib/misiones";

// Vista de coordinación. La cabecera solo enlaza aquí si el rol es coordinador, pero
// la API verifica el permiso: un operador que entre por la URL recibe 403.
export default async function Coordinacion() {
  // Los lugares y los roles (los que tienen los héroes del catálogo) llenan las opciones del formulario.
  const [lugares, heroes] = await Promise.all([obtenerLugares(), obtenerTodosLosHeroes()]);
  const roles = [...new Set(heroes.map(heroe => heroe.rol))];
  return (
    <main className={estilos.pagina}>
      <p className="kicker">Vista de coordinación</p>
      <h1>Publicar misión</h1>
      <FormularioMision lugares={lugares} roles={roles} />
    </main>
  );
}
