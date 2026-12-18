import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const configuredBase =
  (globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> };
  }).process?.env?.VITE_BASE_PATH;

export default defineConfig({
  // GitHub Pages supplies /PrintMix-Core/. Local and Tauri builds use relative assets.
  base: configuredBase || "./",
  plugins: [react()],
  server: { host: "0.0.0.0", port: 1420, strictPort: true },
  clearScreen: false,
  envPrefix: ["VITE_", "TAURI_ENV_*"],
  build: { target: "es2022" }
});
