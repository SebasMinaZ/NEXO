"use client";

// Paso 15: se muestra si una página falla al renderizar. Debe ser un componente de cliente.
export default function ErrorDePagina({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="pagina">
      <div role="alert">
        <h1>Algo salió mal</h1>
        <p>No pudimos mostrar esta página.</p>
        <button type="button" onClick={() => retry()}>
          Reintentar
        </button>
      </div>
    </main>
  );
}
