import { EnlaceHeroe } from "../../components/EnlaceHeroe";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { Pendiente } from "../../components/Pendiente";

// temporal hasta el paso 17: tres héroes fijos para probar la navegación al expediente.
const HEROES_TEMPORALES = [
  { id: 1, nombre: "Voltaria" },
  { id: 2, nombre: "Órbita" },
  { id: 4, nombre: "Bruma" },
];

// Catálogo completo. Componente de servidor: carga los datos y pasa los héroes a un
// componente cliente que filtra.
export default function Catalogo() {
  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo />
      <ul>
        {HEROES_TEMPORALES.map(heroe => (
          <li key={heroe.id}>
            <EnlaceHeroe heroe={heroe} />
          </li>
        ))}
      </ul>
      <Pendiente pasos={[16, 17, 25]} titulo="Lista de héroes">
        Carga los 18 héroes (cargarCatalogoServidor o recorriendo las páginas con obtenerHeroes) y dibuja{" "}
        {"heroes.map((heroe) => <TarjetaHeroe key={heroe.id} heroe={heroe} />)"}. Usa la caché del paso 25 para no
        repetir peticiones.
      </Pendiente>
    </main>
  );
}
