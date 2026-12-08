import { defineConfig } from "@playwright/test";

const port = process.env.PLAYWRIGHT_PORT?.trim() || "3000";
const baseURL = process.env.PLAYWRIGHT_BASE_URL?.trim() || `http://localhost:${port}`;

export default defineConfig({
  testDir: ".",
  testMatch: /auth_smoke\.spec\.ts/,
  timeout: 45_000,
  fullyParallel: false,
  retries: 0,
  use: {
    baseURL,
    headless: true,
  },
  ...(process.env.PLAYWRIGHT_SKIP_WEBSERVER === "true"
    ? {}
    : {
        webServer: {
          command: `npm run start -- --port ${port}`,
          url: `${baseURL}/login`,
          reuseExistingServer: !process.env.CI,
          timeout: 120_000,
        },
      }),
});
