// Vitest configuration (CommonJS — the project is not an ESM package).
// Business logic under test lives in public/assets/js/core.js; app.js is thin
// DOM glue that delegates to core.js, so coverage is scoped to core.js.
const { defineConfig } = require("vitest/config");

module.exports = defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.js"],
    reporters: "default",
    coverage: {
      provider: "v8",
      include: ["public/assets/js/core.js"],
      reporter: ["text", "text-summary", "html", "json-summary"],
      reportsDirectory: "coverage",
      thresholds: {
        statements: 90,
        branches: 90,
        functions: 90,
        lines: 90
      }
    }
  }
});
