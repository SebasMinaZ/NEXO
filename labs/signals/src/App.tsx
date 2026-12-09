import { PanelContext } from "./PanelContext";
import { PanelSignals } from "./PanelSignals";
import { reiniciarConteos, TablaConteos } from "./mediciones";

const PARTES = ["Catálogo", "Disponible", "Potencia", "Integrantes"];

export default function App() {
  return (
    <main>
      <h1>Laboratorio de signals</h1>
      <p>Presupuesto de 100 créditos, máximo 4 héroes. Reclutar y retirar cambian el saldo y la potencia.</p>
      <div className="paneles">
        <PanelSignals />
        <PanelContext />
      </div>
      <p>
        <button type="button" onClick={reiniciarConteos}>
          Reiniciar conteos
        </button>
      </p>
      <TablaConteos partes={PARTES} />
    </main>
  );
}
