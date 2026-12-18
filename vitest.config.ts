import path from "node:path"
import { defineConfig } from "vitest/config"

/** Game-domain TypeScript under `modules/` that unit tests can cover without R3F/React canvas. */
const coverageInclude = [
  "modules/voxel/**/*.ts",
  "modules/world/**/*.ts",
  "modules/player/**/*.ts",
  "modules/scene/**/*.ts",
  "modules/environment/**/*.ts",
  "modules/physics/**/*.ts",
]

/** Documented in `docs/testing-coverage.md` — one row per pattern. */
const coverageExclude = [
  "**/*.test.ts",
  "**/*.types.ts",
  "**/index.ts",
  "**/components/**",
  "**/hooks/**",
]

export default defineConfig({
  resolve: {
    alias: {
      "@modules": path.resolve(import.meta.dirname, "modules"),
    },
  },
  test: {
    environment: "node",
    env: {
      NEXT_PUBLIC_PLAYER_INPUT_E2E: "1",
    },
    include: ["modules/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: coverageInclude,
      exclude: coverageExclude,
      reporter: ["text", "text-summary", "json-summary", "html"],
      reportsDirectory: "./coverage",
      thresholds: {
        statements: 100,
        branches: 100,
        functions: 100,
        lines: 100,
      },
    },
  },
})