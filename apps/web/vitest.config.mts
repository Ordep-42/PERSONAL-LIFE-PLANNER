import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Testes de unidade (lógica pura): arquivos *.test.ts dentro de src/.
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
