import { defineConfig } from "@playwright/test";
const url = process.env.AUDIT_BASE_URL || "http://127.0.0.1:3173";
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 4,
  timeout: 45_000,
  reporter: [
    ["list"],
    ["html", { outputFolder: "artifacts/reports/playwright", open: "never" }],
  ],
  use: {
    baseURL: url,
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    deviceScaleFactor: 1,
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: process.env.AUDIT_BASE_URL
    ? undefined
    : {
        command: "npm run dev -- --hostname 127.0.0.1 --port 3173",
        url,
        reuseExistingServer: true,
        timeout: 60_000,
      },
});
