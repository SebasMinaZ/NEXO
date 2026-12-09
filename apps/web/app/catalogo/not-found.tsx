import Link from "next/link";

export default function PaginaNoEncontrada() {
  return (
    <main className="pagina">
      <h1>Esa página del catálogo no existe</h1>
      <Link href="/catalogo">← Volver al catálogo</Link>
    </main>
  );
}
