import Link from "next/link";

export default function HeroeNoEncontrado() {
  return (
    <main className="pagina">
      <h1>Héroe no encontrado</h1>
      <p>El héroe no existe.</p>
      <Link href="/catalogo">← Volver al catálogo</Link>
    </main>
  );
}
