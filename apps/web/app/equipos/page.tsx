import { CampoToken } from "../../components/CampoToken";
import { ListaEquipos } from "../../components/ListaEquipos";
import { Pendiente } from "../../components/Pendiente";

// Equipos guardados en la API. Los datos son privados: se piden en el navegador con el token.
export default function MisEquipos() {
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Mis equipos</h1>
      <CampoToken />
      <ListaEquipos />
      <Pendiente pasos={[21, 26]} titulo="Validación y mejoras">
        Valida cada equipo con interpretarEquipo (paso 21).
      </Pendiente>
    </main>
  );
}
