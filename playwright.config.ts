export default {
  testDir: "tests/e2e",
  use: { baseURL: "http://localhost:3000", channel: "chrome" },
  webServer: { command: "pnpm start", url: "http://localhost:3000" },
};
