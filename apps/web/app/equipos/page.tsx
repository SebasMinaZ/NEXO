import { ListaEquipos } from "../../components/ListaEquipos";

// Equipos guardados en la API. Los datos son privados: se piden en el navegador con el token.
// Cada equipo se valida con interpretarEquipo (paso 21) dentro de lib/equipos.ts.
export default function MisEquipos() {
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <ListaEquipos />
    </main>
  );
}
