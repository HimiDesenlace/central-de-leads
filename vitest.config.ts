import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["server/test/**/*.test.ts", "web/test/**/*.test.ts"],
    environment: "node",
    coverage: { provider: "v8", include: ["server/src/**/*.ts", "web/src/localApi.ts", "shared/**/*.ts"], exclude: ["server/src/index.ts", "server/src/seed-cli.ts"], reporter: ["text", "json-summary"], thresholds: { lines: 85 } },
  },
});
