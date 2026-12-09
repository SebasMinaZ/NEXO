import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@dominio": fileURLToPath(new URL("./packages/dominio", import.meta.url)) } },
  // Solo las pruebas unitarias: tests/e2e es de Playwright y se ejecuta aparte.
  test: { include: ["tests/unit/**/*.test.ts"] },
});
