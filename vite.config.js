import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router"],
          "firebase-vendor": ["firebase/app", "firebase/auth"],
          "query-vendor": ["@tanstack/react-query", "axios"],
          "motion-vendor": ["framer-motion"],
          "charts-vendor": ["recharts"],
          "maps-vendor": ["dotted-map"],
          "ui-vendor": ["lucide-react", "react-hot-toast", "sweetalert2"],
        },
      },
    },
  },
});
