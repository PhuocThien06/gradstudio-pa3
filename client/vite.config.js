import { defineConfig } from "vite";
const proxy = {
  "/api": { target: "http://localhost:3001", changeOrigin: true },
  "/vnpay": { target: "http://localhost:3001", changeOrigin: true },
};
export default defineConfig({
  server: { proxy },
  preview: { proxy, allowedHosts: [".trycloudflare.com"] },
  build: { target: "es2022" },
});
