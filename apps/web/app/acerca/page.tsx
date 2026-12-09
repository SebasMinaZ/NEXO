// Paso 16: página de información sin datos que cambien. Next.js genera su HTML al construir (SSG).
export default function Acerca() {
  return (
    <main className="pagina">
      <h1>Acerca de NEXO</h1>
      <p>NEXO es la central desde la que formas un equipo de héroes y lo asignas a una misión.</p>
      <p>Es el proyecto del reto 4 del curso de Frontend de la Universidad de Caldas.</p>
    </main>
  );
}
