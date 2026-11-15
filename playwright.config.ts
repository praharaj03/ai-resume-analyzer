import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "*.spec.ts",
  use: {
    baseURL: "http://127.0.0.1:3100",
    browserName: "chromium",
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "node .next/standalone/server.js",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: false,
    env: { PORT: "3100", HOSTNAME: "127.0.0.1", AI_GATEWAY_API_KEY: "", AI_GATEWAY_MODEL: "", VERCEL_OIDC_TOKEN: "" },
  },
});
