import path from "node:path"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    alias: {
      "@modules": path.resolve(import.meta.dirname, "modules"),
    },
  },
  test: {
    environment: "node",
    include: ["modules/**/*.test.ts"],
  },
})