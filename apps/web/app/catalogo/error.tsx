"use client";

// Paso 16: se muestra si la API falla o responde con datos inválidos.
export default function ErrorCatalogo({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="pagina">
      <div role="alert">
        <h1>No pudimos cargar los héroes</h1>
        <button type="button" onClick={() => retry()}>
          Reintentar
        </button>
      </div>
    </main>
  );
}
