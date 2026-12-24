import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

const fixture = fileURLToPath(new URL("./", import.meta.url));
const root = fileURLToPath(new URL("../../../", import.meta.url));
const local = (file: string) => fileURLToPath(new URL(file, import.meta.url));
export default defineConfig({
  root: fixture,
  plugins: [react(), tailwind()],
  resolve: {
    alias: [
      { find: /^@\/lib\/evidence\/store$/, replacement: local("store.fixture.ts") },
      { find: /^@\/lib\/evidence\/types$/, replacement: local("types.fixture.ts") },
      { find: "@", replacement: local("../../../src") },
    ],
  },
  server: { host: "127.0.0.1", port: 19884, strictPort: true, fs: { allow: [root] } },
});
