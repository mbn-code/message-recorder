import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3777",
    viewport: { width: 1280, height: 1000 },
    deviceScaleFactor: 2,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 1000 },
        deviceScaleFactor: 2,
      },
    },
  ],
  webServer: {
    command: "npm run dev -- --port 3777",
    url: "http://localhost:3777",
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
