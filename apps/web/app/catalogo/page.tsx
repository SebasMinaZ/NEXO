import { validarCatalogo } from "../../../../packages/dominio/esquemas";
import { FiltrosCatalogo } from "../../components/FiltrosCatalogo";
import { Pendiente } from "../../components/Pendiente";
import { cargarCatalogoServidor } from "../../lib/catalogoServidor";
import { API_NEXO } from "../../lib/config";

// Catálogo completo. Componente de servidor: carga los datos y pasa los héroes a un
// componente cliente que filtra.
export default async function Catalogo() {
  // Paso 16: la petición se hace en el servidor y el resultado se valida antes de usarlo.
  const heroes = validarCatalogo(await cargarCatalogoServidor(API_NEXO));

  return (
    <main className="pagina">
      <p className="kicker">Arsenal de héroes</p>
      <h1>Catálogo</h1>
      <FiltrosCatalogo heroes={heroes} />
      <Pendiente pasos={[17, 25]} titulo="Tarjetas y caché">
        Dibuja una TarjetaHeroe por héroe y usa la caché del paso 25 para no repetir peticiones.
      </Pendiente>
    </main>
  );
}
