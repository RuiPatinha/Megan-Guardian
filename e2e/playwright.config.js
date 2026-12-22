import { defineConfig } from "@playwright/test";

const PORT = 8090;
const maven = process.platform === "win32" ? ".\\mvnw.cmd" : "./mvnw";

export default defineConfig({
    testDir: ".",
    // One at a time, because the demo family is shared
    workers: 1,
    use: {
        baseURL: `http://localhost:${PORT}`,
        // The Chrome that is already installed, so there is no browser to download
        channel: "chrome",
        trace: "retain-on-failure"
    },
    // Starts the application with a temporary database
    webServer: {
        command: `${maven} -q spring-boot:test-run`,
        cwd: "../back-end",
        env: { SERVER_PORT: String(PORT) },
        url: `http://localhost:${PORT}/api`,
        timeout: 180_000
    }
});
