import { defineConfig } from "@playwright/test";

const url = "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "e2e",
  // The flows share one database.
  workers: 1,
  use: { baseURL: url, channel: "msedge", trace: "retain-on-failure" },
  webServer: {
    command: "npx tsx e2e/prepare-db.ts && npx next build && npx next start -H 127.0.0.1 -p 3100",
    url,
    timeout: 240_000,
    reuseExistingServer: false,
    env: { DATABASE_URL: "file:./e2e/.tmp/e2e.sqlite", BACKUP_DIR: "e2e/.tmp/backups" },
  },
});
