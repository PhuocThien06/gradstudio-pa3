import { defineConfig } from "vite";
const proxy = {
  "/api": { target: "http://localhost:3001", changeOrigin: true },
};
export default defineConfig({
  server: { proxy },
  preview: { proxy },
  build: { target: "es2022" },
});
