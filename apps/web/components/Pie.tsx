import { API_NEXO } from "../lib/config";
import estilos from "./Pie.module.css";

// Pie de todas las páginas: marca, nota de la referencia y enlace a la API docente.
export function Pie() {
  return (
    <footer className={estilos.pie}>
      <span className={estilos.marca}>NEXO</span>
      <p>Referencia visual del Reto 4 · Personajes originales</p>
      <a href={API_NEXO} target="_blank" rel="noreferrer">
        Explorar API ↗
      </a>
    </footer>
  );
}
