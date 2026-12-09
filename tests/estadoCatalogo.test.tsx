// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { EstadoCatalogo } from "../labs/vite/src/EstadoCatalogo";

afterEach(cleanup);

test("mientras carga muestra un aviso de estado", () => {
  render(<EstadoCatalogo estado="cargando" heroes={[]} onReintentar={vi.fn()} onSeleccionar={vi.fn()} />);

  expect(screen.getByRole("status")).toHaveTextContent("Buscando héroes…");
});

test("con error muestra la alerta y permite reintentar", () => {
  const onReintentar = vi.fn();
  render(
    <EstadoCatalogo
      estado="error"
      heroes={[]}
      error="Sin conexión"
      onReintentar={onReintentar}
      onSeleccionar={vi.fn()}
    />,
  );

  expect(screen.getByRole("alert")).toHaveTextContent("Sin conexión");
  fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
  expect(onReintentar).toHaveBeenCalledOnce();
});
