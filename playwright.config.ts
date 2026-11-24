import { fixtureLibrary } from "./tests/fixtures/library";
import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 2,
  timeout: 45000,
  use: {
    storageState: {cookies:[], origins:[{origin:"http://127.0.0.1:1420",
      localStorage:[{name:"homeconsole.library.v1",value:JSON.stringify(fixtureLibrary)}]}]},
    baseURL: "http://127.0.0.1:1420",
    viewport: { width: 1920, height: 1080 },
    launchOptions: {
      executablePath:
        process.env.CHROMIUM_PATH ||
        (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
    },
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npm run dev -- --host 127.0.0.1",
    url: "http://127.0.0.1:1420",
    reuseExistingServer: !process.env.CI,
  },
});
