import { bindings, defineConfig, exports } from "cf/config";

// Runtime values come from Workers Builds build variables
// (dashboard: Worker > Settings > Build > Variables and secrets).
// Secrets declared here are uploaded on deploy by scripts/deploy.mjs.
export default defineConfig({
  worker: {
    name: "sudoku-mcp",
    compatibilityDate: "2026-08-03",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "src/index.ts",
    observability: {
      enabled: true,
      logs: { enabled: true, headSamplingRate: 1 }
    },
    env: {
      SUDOKU_GAME: bindings.durableObject({ worker: "sudoku-mcp", exportName: "SudokuGame" }),
      SECRET_PATH: bindings.secret()
    },
    exports: {
      SudokuGame: exports.durableObject({ storage: "sqlite" })
    }
  }
});
