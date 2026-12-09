import { Misiones } from "../components/Misiones";
import { Portada } from "../components/Portada";
import estilos from "../components/SeccionObjetivo.module.css";
import { obtenerHeroes } from "../lib/catalogo";
import { obtenerMisiones } from "../lib/misiones";

// Campaña: portada y misiones. Es un componente de servidor; los totales salen de la API.
export default async function Campana() {
  const [heroes, { total: totalMisiones, misiones }] = await Promise.all([obtenerHeroes(1), obtenerMisiones()]);
  return (
    <main>
      <Portada agentes={heroes.count} misiones={totalMisiones} />
      <section id="misiones" className={estilos.seccion} aria-labelledby="titulo-objetivo">
        <div className={estilos.titulo}>
          <div>
            <p className="kicker">01 / El objetivo</p>
            <h2 id="titulo-objetivo">La ciudad no espera.</h2>
          </div>
          <p className={estilos.descripcion}>
            Conoce el objetivo y sus condiciones.
            <br />
            Abre una misión antes de reunir a tu equipo.
          </p>
        </div>
        <Misiones misiones={misiones} />
      </section>
    </main>
  );
}
