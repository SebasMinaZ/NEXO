import { PanelAcceso } from "../../components/PanelAcceso";
import { Pendiente } from "../../components/Pendiente";

// Registro e inicio de sesión contra la API docente. La sesión vive solo en memoria.
export default function Ingresar() {
  return (
    <main className="pagina">
      <h1>Ingresar</h1>
      <PanelAcceso />
      <Pendiente pasos={[20]} titulo="Validación de campos">
        Etiquetas con ayuda y errores junto a cada campo, antes de enviar (paso 20). Por ahora solo se muestra el
        mensaje que devuelve la API.
      </Pendiente>
    </main>
  );
}
