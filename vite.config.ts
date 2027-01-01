import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  build: {
    // Vite 8 sube el mínimo a Safari 16.4 / Chrome 111. La gente vota desde su
    // móvil en la asamblea, así que se mantienen los navegadores de antes.
    target: ["es2020", "edge88", "firefox78", "chrome87", "safari14"],
    cssMinify: "lightningcss",
  },
  plugins: [
    react(),
    mode === 'development' &&
    componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
}));
