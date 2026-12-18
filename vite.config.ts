import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const isGitHubActions =
  (globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> };
  }).process?.env?.GITHUB_ACTIONS === "true";

export default defineConfig({
  // GitHub Pages serves this project beneath /PrintMix-Core/.
  // Relative asset URLs also keep the PWA usable in the Tauri desktop build.
  base: isGitHubActions ? "/PrintMix-Core/" : "./",
  plugins: [react()],
  server: { host: "0.0.0.0", port: 1420, strictPort: true },
  clearScreen: false,
  envPrefix: ["VITE_", "TAURI_ENV_*"],
  build: { target: "es2022" }
});
