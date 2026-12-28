import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;

/**
 * Two suites:
 *  - mocked: e2e/mocked, runs against `vite build --mode e2e` (fake Auth0,
 *    /api intercepted by the tests). Runs in CI.
 *  - smoke:  e2e/smoke, read-only checks against a real deployment
 *    (E2E_BASE_URL, default UAT). Run by hand.
 */
export default defineConfig({
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    locale: "de-DE",
    timezoneId: "Europe/Berlin",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "mocked",
      testDir: "e2e/mocked",
      use: {
        ...devices["Desktop Chrome"],
        baseURL: `http://localhost:${PORT}`,
      },
    },
    {
      name: "smoke",
      testDir: "e2e/smoke",
      retries: 1,
      use: {
        ...devices["Desktop Chrome"],
        baseURL:
          process.env.E2E_BASE_URL || "https://skdvin-webapp-acc.herokuapp.com",
      },
    },
  ],
  // Only the mocked suite needs a local server; Playwright starts it lazily
  // for every run, so skip it when only the smoke project is selected.
  webServer: process.argv.includes("--project=smoke")
    ? undefined
    : {
        command: `npx vite build --mode e2e --outDir dist-e2e && npx vite preview --mode e2e --outDir dist-e2e --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
});
