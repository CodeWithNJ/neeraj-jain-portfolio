import { defineConfig } from "vitest/config";
import mdx from "@mdx-js/rollup";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [
    // Compiles the case-study .mdx bodies for tests. Next compiles them with @next/mdx;
    // pages pass `components` explicitly, so both render the same tree.
    { enforce: "pre", ...mdx() },
    react({ include: /\.(mdx|jsx|tsx)$/ }),
  ],
  resolve: {
    // Vite 8 reads the "@/*" alias from tsconfig.json; no extra plugin needed.
    tsconfigPaths: true,
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
