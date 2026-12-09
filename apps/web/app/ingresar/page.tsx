import estilos from "../../components/Formulario.module.css";
import { PanelAcceso } from "../../components/PanelAcceso";

// Registro e inicio de sesión contra la API docente. La sesión vive solo en memoria.
export default function Ingresar() {
  return (
    <main className={estilos.pagina}>
      <p className="kicker">Acceso a la red</p>
      <h1>Ingresar</h1>
      <PanelAcceso />
    </main>
  );
}
