import { defineConfig, devices } from "@playwright/test";
import path from "node:path";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";

process.env.E2E_EMAIL_DIR ||= mkdtempSync(path.join(tmpdir(), "bassaddict-test-mail-"));

export default defineConfig({
  testDir: "./e2e",
  timeout: 45_000,
  expect: { timeout: 10_000 },
  workers: 1,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://127.0.0.1:28768",
    trace: "retain-on-failure",
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH }
      : undefined,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "python3 manage.py migrate --noinput && python3 manage.py seed_catalog && python3 manage.py shell < scripts/seed_e2e.py && python3 manage.py runserver 127.0.0.1:18000 --noreload",
      cwd: path.resolve(__dirname, "../backend"),
      env: { DJANGO_SETTINGS_MODULE: "config.settings.e2e", PYTHONDONTWRITEBYTECODE: "1" },
      url: "http://127.0.0.1:18000/api/v1/categories/",
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: (process.env.E2E_SKIP_BUILD === "1" ? "" : "npm run build && ") + "npx next start --hostname 127.0.0.1 --port 28768",
      cwd: __dirname,
      env: { NEXT_PUBLIC_API_URL: "http://127.0.0.1:18000/api/v1" },
      url: "http://127.0.0.1:28768",
      reuseExistingServer: false,
      timeout: 240_000,
    },
  ],
});
