import { CampoToken } from "../../components/CampoToken";
import { ListaAsignaciones } from "../../components/ListaAsignaciones";

// Asignaciones de equipos a misiones. Los datos son privados: se piden en el navegador con el token.
export default function Asignaciones() {
  return (
    <main className="pagina">
      <p className="kicker">Operaciones guardadas</p>
      <h1>Asignaciones</h1>
      <CampoToken />
      <ListaAsignaciones />
    </main>
  );
}
