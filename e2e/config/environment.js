const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const environment = Object.freeze({
  baseURL: process.env.E2E_BASE_URL || "http://127.0.0.1:3000",
  testTimeout: Number(process.env.E2E_TEST_TIMEOUT || 30_000),
  expectTimeout: Number(process.env.E2E_EXPECT_TIMEOUT || 7_000),
  actionTimeout: Number(process.env.E2E_ACTION_TIMEOUT || 10_000),
  navigationTimeout: Number(process.env.E2E_NAVIGATION_TIMEOUT || 15_000),
});

module.exports = { environment };
