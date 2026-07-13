import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { nodePolyfills } from "vite-plugin-node-polyfills";
import wasm from "vite-plugin-wasm";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [
    vue(),
    wasm(),
    nodePolyfills({
      globals: {
        Buffer: true,
        global: true,
        process: true,
      },
      protocolImports: true,
    }),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: {
      "/api/blockfrost-preprod": {
        target: "https://cardano-preprod.blockfrost.io",
        changeOrigin: true,
        rewrite: (path) =>
          path.replace(/^\/api\/blockfrost-preprod/, "/api/v0"),
      },
      "/api/blockfrost-mainnet": {
        target: "https://cardano-mainnet.blockfrost.io",
        changeOrigin: true,
        rewrite: (path) =>
          path.replace(/^\/api\/blockfrost-mainnet/, "/api/v0"),
      },
    },
  },
  optimizeDeps: {
    exclude: [
      "@hydra-sdk/cardano-wasm",
      "@emurgo/cardano-serialization-lib-browser",
    ],
    esbuildOptions: {
      target: "es2020",
    },
  },
  build: {
    target: "es2020",
  },
});
