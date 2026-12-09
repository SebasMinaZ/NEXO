import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@dominio": fileURLToPath(new URL("./packages/dominio", import.meta.url)) } },
  // Solo archivos .test: tests/e2e usa .spec y se ejecuta aparte con Playwright.
  test: { include: ["tests/**/*.test.{ts,tsx}"], css: { include: [/packages\/estilos\/.+\.css/] } },
});
