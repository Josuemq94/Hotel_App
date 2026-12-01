const { defineConfig, devices } = require("@playwright/test");
const os = require("os");
const path = require("path");
const { environment } = require("./e2e/config/environment");

module.exports = defineConfig({
  testDir: "./e2e/tests",
  globalSetup: require.resolve("./e2e/setup/global-setup"),
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  timeout: environment.testTimeout,
  expect: { timeout: environment.expectTimeout },
  reporter: [
    ["list"],
    ["html", { outputFolder: "e2e/reports/html", open: "never" }],
  ],
  outputDir: path.join(os.tmpdir(), "hotel-pura-vida-e2e-results"),
  use: {
    baseURL: environment.baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    video: "off",
    actionTimeout: environment.actionTimeout,
    navigationTimeout: environment.navigationTimeout,
    ...devices["Desktop Chrome"],
  },
  webServer: {
    command: "npm start",
    url: `${environment.baseURL}/api/health`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
