export default {
  workers: 2,
  timeout: 45000,
  testDir: "tests/e2e",
  use: { baseURL: "http://localhost:5198", channel: "chrome" },
  webServer: {
    env: { NC_DEMO: "1" },
    command: "pnpm dev --port 5198",
    url: "http://localhost:5198",
  },
};
