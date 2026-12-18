import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Two pages, two entries: the overview at / and the workspace at /work.html.
// Separate pages keep URLs like /work.html?state=empty working on any static
// host with no rewrite rules.
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: { main: "index.html", work: "work.html" },
    },
  },
});
